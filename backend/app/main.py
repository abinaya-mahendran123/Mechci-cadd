"""MECHCI API — FastAPI over the Python-owned PostgreSQL content store."""
from __future__ import annotations

import re
import uuid
from pathlib import Path
from typing import Any

from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel

from . import store
from .admin import router as admin_router
from .config import settings
from .mailer import log_submission, send_mail
from .site_info import SITE_INFO

app = FastAPI(title="MECHCI API", version="2.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

BACKEND_ROOT = Path(__file__).resolve().parent.parent
MEDIA_DIR = BACKEND_ROOT / "storage" / "media"
FRONTEND_DIST = BACKEND_ROOT.parent / "frontend" / "dist"

EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


@app.on_event("startup")
def startup() -> None:
    try:
        store.init_db()
    except Exception as exc:  # pragma: no cover - configuration issue
        print(f"WARNING: database unavailable at startup: {exc}")


@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok", "site": "mechci.com"}


@app.get("/api/site")
def get_site() -> dict[str, Any]:
    values = store.get_settings()
    if not values:
        values = dict(SITE_INFO)
    return {
        "name": values.get("name", "MECHCI"),
        "description": values.get("description", ""),
        "url": settings.PUBLIC_SITE_URL,
        "phone": values.get("phone", SITE_INFO["phone"]),
        "email": values.get("email", SITE_INFO["email"]),
        "addresses": values.get("addresses", SITE_INFO["addresses"]),
        "social": values.get("social", SITE_INFO["social"]),
    }


@app.get("/api/menus/main")
def get_main_menu() -> list[dict[str, Any]]:
    return store.get_menu("main")


@app.get("/api/pages")
def list_pages() -> list[dict[str, Any]]:
    return store.list_pages()


@app.get("/api/pages/{slug}")
def get_page(slug: str) -> dict[str, Any]:
    normalized = slug.strip("/") or "home"
    page = store.get_page(normalized)
    if not page:
        raise HTTPException(status_code=404, detail="Page not found")
    return page


@app.get("/api/media/{filename:path}")
def get_media(filename: str) -> FileResponse:
    item = store.get_media(filename)
    if not item:
        raise HTTPException(status_code=404, detail="Media not found")
    path = Path(item["path"])
    if not path.exists():
        raise HTTPException(status_code=404, detail="Media file missing")
    return FileResponse(path, media_type=item.get("content_type"))


class ContactPayload(BaseModel):
    name: str = ""
    email: str = ""
    phone: str = ""
    company: str = ""
    subject: str = ""
    message: str = ""


@app.post("/api/forms/contact")
def submit_contact(payload: ContactPayload) -> JSONResponse:
    data = payload.model_dump()
    if not EMAIL_RE.match(data["email"]):
        raise HTTPException(status_code=422, detail="A valid email address is required")
    if not data["message"].strip():
        raise HTTPException(status_code=422, detail="Message is required")

    body = (
        "New contact form submission from mechci.com\n\n"
        f"Name: {data['name']}\nEmail: {data['email']}\nPhone: {data['phone']}\n"
        f"Company: {data['company']}\nSubject: {data['subject']}\n\n{data['message']}"
    )
    sent = send_mail("MECHCI contact form: " + (data["subject"] or "New enquiry"), body, data["email"])
    log_submission("contact", {**data, "email_sent": sent})
    store.add_submission("contact", data, sent)
    return JSONResponse({"ok": True, "email_sent": sent})


@app.post("/api/forms/resume")
async def submit_resume(
    name: str = Form(...),
    email: str = Form(...),
    phone: str = Form(""),
    job: str = Form(""),
    message: str = Form(""),
    cv: UploadFile = File(...),
) -> JSONResponse:
    if not EMAIL_RE.match(email):
        raise HTTPException(status_code=422, detail="A valid email address is required")

    suffix = Path(cv.filename or "").suffix.lower()
    if suffix not in settings.ALLOWED_CV_EXTENSIONS:
        raise HTTPException(status_code=422, detail="CV must be a PDF, DOC or DOCX file")

    content = await cv.read()
    if len(content) > settings.MAX_UPLOAD_MB * 1024 * 1024:
        raise HTTPException(status_code=413, detail="CV file is too large")
    if not content:
        raise HTTPException(status_code=422, detail="CV file is empty")

    settings.UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
    safe_name = f"{uuid.uuid4().hex}{suffix}"
    saved = settings.UPLOAD_DIR / safe_name
    saved.write_bytes(content)

    body = (
        "New resume submission from mechci.com\n\n"
        f"Name: {name}\nEmail: {email}\nPhone: {phone}\nJob: {job}\n\n{message}\n\n"
        f"CV: {safe_name}"
    )
    sent = send_mail("MECHCI resume submission: " + name, body, email, saved)
    record = {
        "name": name,
        "email": email,
        "phone": phone,
        "job": job,
        "message": message,
        "cv": safe_name,
    }
    log_submission("resume", {**record, "email_sent": sent})
    store.add_submission("resume", record, sent)
    return JSONResponse({"ok": True, "email_sent": sent})


# Admin and media are registered before the catch-all frontend mount.
app.include_router(admin_router)
if MEDIA_DIR.exists():
    app.mount("/media", StaticFiles(directory=str(MEDIA_DIR)), name="media")
if FRONTEND_DIST.exists():
    @app.get("/{full_path:path}", include_in_schema=False)
    def spa_fallback(full_path: str):
        """Serve built assets, then fall back to index.html for SPA routes."""
        root = FRONTEND_DIST.resolve()
        candidate = (root / full_path).resolve()
        if candidate.is_file() and root in candidate.parents:
            return FileResponse(candidate)
        index = root / "index.html"
        if index.exists():
            return FileResponse(index)
        raise HTTPException(status_code=404, detail="Not found")

    app.mount("/", StaticFiles(directory=str(FRONTEND_DIST), html=True), name="frontend")

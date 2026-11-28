"""Small, password-protected admin area for the Python-owned content store."""
from __future__ import annotations

import hashlib
import hmac
import html
import json
import uuid
from pathlib import Path

from fastapi import APIRouter, Depends, File, Form, HTTPException, Request, UploadFile
from fastapi.responses import HTMLResponse, RedirectResponse
from fastapi.security import HTTPBasic, HTTPBasicCredentials

from .config import settings
from . import store

router = APIRouter(prefix="/admin", tags=["admin"])
security = HTTPBasic()

STYLE = """
<style>
body{font-family:Arial,sans-serif;max-width:1100px;margin:30px auto;padding:0 20px;color:#131e3c}
h1{color:#0f1934}a{color:#f55b14}table{border-collapse:collapse;width:100%}
td,th{border:1px solid #ddd;padding:8px;text-align:left}textarea{width:100%;height:420px;font-family:monospace;font-size:12px}
input,button{padding:8px 14px;margin:6px 0}button,.btn{background:#f55b14;color:#fff;border:0;padding:10px 18px;text-decoration:none;display:inline-block}
nav a{margin-right:14px}
</style>
"""


def verify(credentials: HTTPBasicCredentials = Depends(security)) -> str:
    stored = settings.ADMIN_PASSWORD_HASH
    if not stored or "$" not in stored:
        raise HTTPException(status_code=503, detail="Admin password not configured")
    salt_hex, expected = stored.split("$", 1)
    digest = hashlib.pbkdf2_hmac(
        "sha256", credentials.password.encode(), bytes.fromhex(salt_hex), 200_000
    ).hex()
    if not (
        hmac.compare_digest(credentials.username, settings.ADMIN_USER)
        and hmac.compare_digest(digest, expected)
    ):
        raise HTTPException(status_code=401, detail="Bad credentials", headers={"WWW-Authenticate": "Basic"})
    return credentials.username


def page(title: str, body: str) -> str:
    return f"""<!doctype html><html><head><meta charset='utf-8'><title>{html.escape(title)}</title>{STYLE}</head>
<body><h1>{html.escape(title)}</h1>
<nav><a href='/admin'>Dashboard</a><a href='/admin/pages'>Pages</a><a href='/admin/menu'>Menu</a>
<a href='/admin/settings'>Settings</a><a href='/admin/media'>Media</a><a href='/admin/submissions'>Submissions</a>
<a href='/'>View site</a></nav><hr>{body}</body></html>"""


@router.get("", response_class=HTMLResponse)
def dashboard(user: str = Depends(verify)) -> str:
    pages = store.list_pages()
    submissions = store.list_submissions(5)
    body = f"<p>Signed in as <strong>{html.escape(user)}</strong></p>"
    body += f"<p>Pages: <strong>{len(pages)}</strong> · Recent submissions: <strong>{len(submissions)}</strong></p>"
    return page("MECHCI admin", body)


@router.get("/pages", response_class=HTMLResponse)
def pages_list(user: str = Depends(verify)) -> str:
    rows = "".join(
        f"<tr><td>{p['id']}</td><td>{html.escape(p['title'])}</td><td>{html.escape(p['path'])}</td>"
        f"<td><a href='/admin/pages/{p['id']}'>Edit</a></td></tr>"
        for p in store.list_pages()
    )
    return page("Pages", f"<table><tr><th>ID</th><th>Title</th><th>Path</th><th></th></tr>{rows}</table>")


@router.get("/pages/{page_id}", response_class=HTMLResponse)
def page_edit(page_id: int, user: str = Depends(verify)) -> str:
    item = store.get_page_by_id(page_id)
    if not item:
        raise HTTPException(status_code=404, detail="Page not found")
    sections = json.dumps(item["sections"], indent=2, ensure_ascii=False)
    forms = json.dumps(item["forms"], indent=2, ensure_ascii=False)
    body = f"""
<form method='post'>
<label>Title<br><input name='title' value='{html.escape(item['title'], quote=True)}' style='width:60%'></label><br>
<label>Path<br><input name='path' value='{html.escape(item['path'], quote=True)}' style='width:60%'></label><br>
<label>Sections JSON<br><textarea name='sections'>{html.escape(sections)}</textarea></label><br>
<label>Forms JSON<br><textarea name='forms' style='height:160px'>{html.escape(forms)}</textarea></label><br>
<button type='submit'>Save page</button>
</form>"""
    return page(f"Edit: {item['title']}", body)


@router.post("/pages/{page_id}")
def page_save(
    page_id: int,
    title: str = Form(...),
    path: str = Form(...),
    sections: str = Form(...),
    forms: str = Form("[]"),
    user: str = Depends(verify),
) -> RedirectResponse:
    try:
        sections_data = json.loads(sections)
        forms_data = json.loads(forms)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid JSON: {exc}")
    if not store.update_page(page_id, {
        "title": title,
        "path": path,
        "sections_json": sections_data,
        "forms_json": forms_data,
    }):
        raise HTTPException(status_code=404, detail="Page not found")
    return RedirectResponse("/admin/pages", status_code=303)


@router.get("/menu", response_class=HTMLResponse)
def menu_edit(user: str = Depends(verify)) -> str:
    data = json.dumps(store.get_menu("main"), indent=2, ensure_ascii=False)
    return page("Menu", f"<form method='post'><textarea name='items'>{html.escape(data)}</textarea><br><button>Save menu</button></form>")


@router.post("/menu")
def menu_save(items: str = Form(...), user: str = Depends(verify)) -> RedirectResponse:
    try:
        data = json.loads(items)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid JSON: {exc}")
    store.upsert_menu("main", data)
    return RedirectResponse("/admin/menu", status_code=303)


@router.get("/settings", response_class=HTMLResponse)
def settings_edit(user: str = Depends(verify)) -> str:
    data = json.dumps(store.get_settings(), indent=2, ensure_ascii=False)
    return page("Site settings", f"<form method='post'><textarea name='values'>{html.escape(data)}</textarea><br><button>Save settings</button></form>")


@router.post("/settings")
def settings_save(values: str = Form(...), user: str = Depends(verify)) -> RedirectResponse:
    try:
        data = json.loads(values)
    except json.JSONDecodeError as exc:
        raise HTTPException(status_code=400, detail=f"Invalid JSON: {exc}")
    store.set_settings(data)
    return RedirectResponse("/admin/settings", status_code=303)


@router.get("/media", response_class=HTMLResponse)
def media_list(user: str = Depends(verify)) -> str:
    items = store.list_media()
    rows = "".join(
        f"<tr><td>{html.escape(m['filename'])}</td><td><a href='/media/{html.escape(m['filename'])}'>view</a></td>"
        f"<td><form method='post' action='/admin/media/delete/{html.escape(m['filename'])}'><button>Delete</button></form></td></tr>"
        for m in items[:500]
    )
    upload = """
<form method='post' enctype='multipart/form-data'>
<input type='file' name='file' required><button>Upload</button>
</form>"""
    return page("Media", upload + f"<p>{len(items)} files</p><table>{rows}</table>")


@router.post("/media")
async def media_upload(file: UploadFile = File(...), user: str = Depends(verify)) -> RedirectResponse:
    name = f"{uuid.uuid4().hex}-{(file.filename or 'file').replace(' ', '_')}"
    target = settings.UPLOAD_DIR.parent / "media" / name
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_bytes(await file.read())
    store.upsert_media({
        "filename": name,
        "title": file.filename or "",
        "content_type": file.content_type or "application/octet-stream",
        "path": str(target),
    })
    return RedirectResponse("/admin/media", status_code=303)


@router.post("/media/delete/{filename:path}")
def media_delete(filename: str, user: str = Depends(verify)) -> RedirectResponse:
    item = store.get_media(filename)
    if item:
        path = Path(item.path)
        if path.exists():
            path.unlink()
        store.delete_media(filename)
    return RedirectResponse("/admin/media", status_code=303)


@router.get("/submissions", response_class=HTMLResponse)
def submissions(user: str = Depends(verify)) -> str:
    rows = "".join(
        f"<tr><td>{s['created_at']}</td><td>{html.escape(s['kind'])}</td>"
        f"<td><pre>{html.escape(json.dumps(s['data'], indent=2, ensure_ascii=False))}</pre></td></tr>"
        for s in store.list_submissions()
    )
    return page("Submissions", f"<table><tr><th>When</th><th>Type</th><th>Data</th></tr>{rows}</table>")

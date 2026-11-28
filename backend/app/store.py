"""Database access for the Python-owned content store."""
from __future__ import annotations

from typing import Any

from sqlalchemy import create_engine, select
from sqlalchemy.orm import Session, sessionmaker

from .config import settings
from .models import Base, Media, Menu, Page, SiteSetting, Submission

engine = create_engine(settings.DATABASE_URL, pool_pre_ping=True, future=True)
SessionLocal = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False, future=True)


def init_db() -> None:
    Base.metadata.create_all(engine)


# ---------- Pages ----------

def list_pages() -> list[dict[str, Any]]:
    with SessionLocal() as session:
        rows = session.scalars(select(Page).order_by(Page.id)).all()
        return [
            {"id": r.id, "slug": r.slug, "title": r.title, "path": r.path}
            for r in rows
        ]


def get_page(slug: str) -> dict[str, Any] | None:
    with SessionLocal() as session:
        row = session.scalar(select(Page).where(Page.slug == slug))
        if not row:
            return None
        return {
            "id": row.id,
            "slug": row.slug,
            "title": row.title,
            "path": row.path,
            "sections": row.sections_json or [],
            "forms": row.forms_json or [],
        }


def get_page_by_id(page_id: int) -> dict[str, Any] | None:
    with SessionLocal() as session:
        row = session.get(Page, page_id)
        if not row:
            return None
        return {
            "id": row.id,
            "slug": row.slug,
            "title": row.title,
            "path": row.path,
            "sections": row.sections_json or [],
            "forms": row.forms_json or [],
        }


def update_page(page_id: int, values: dict[str, Any]) -> bool:
    with SessionLocal() as session:
        row = session.get(Page, page_id)
        if not row:
            return False
        for key in ("title", "path", "sections_json", "forms_json"):
            if key in values:
                setattr(row, key, values[key])
        session.commit()
        return True


def upsert_page(data: dict[str, Any]) -> None:
    with SessionLocal() as session:
        row = session.scalar(select(Page).where(Page.slug == data["slug"]))
        if row is None:
            row = Page(slug=data["slug"])
            session.add(row)
        row.title = data.get("title", "")
        row.path = data.get("path", f"/{data['slug']}/")
        row.sections_json = data.get("sections", [])
        row.forms_json = data.get("forms", [])
        session.commit()


# ---------- Menus ----------

def get_menu(slug: str = "main") -> list[dict[str, Any]]:
    with SessionLocal() as session:
        row = session.scalar(select(Menu).where(Menu.slug == slug))
        return row.items_json if row else []


def upsert_menu(slug: str, items: list[dict[str, Any]]) -> None:
    with SessionLocal() as session:
        row = session.scalar(select(Menu).where(Menu.slug == slug))
        if row is None:
            row = Menu(slug=slug)
            session.add(row)
        row.items_json = items
        session.commit()


# ---------- Site settings ----------

def get_settings() -> dict[str, Any]:
    with SessionLocal() as session:
        rows = session.scalars(select(SiteSetting)).all()
        return {row.key: row.value for row in rows}


def set_settings(values: dict[str, Any]) -> None:
    with SessionLocal() as session:
        for key, value in values.items():
            row = session.get(SiteSetting, key)
            if row is None:
                row = SiteSetting(key=key)
                session.add(row)
            row.value = value
        session.commit()


# ---------- Media ----------

def list_media() -> list[dict[str, Any]]:
    with SessionLocal() as session:
        rows = session.scalars(select(Media).order_by(Media.id)).all()
        return [
            {"id": r.id, "filename": r.filename, "title": r.title, "path": r.path}
            for r in rows
        ]


def get_media(filename: str) -> Media | None:
    with SessionLocal() as session:
        return session.scalar(select(Media).where(Media.filename == filename))


def upsert_media(data: dict[str, Any]) -> None:
    with SessionLocal() as session:
        row = session.scalar(select(Media).where(Media.filename == data["filename"]))
        if row is None:
            row = Media(filename=data["filename"])
            session.add(row)
        row.title = data.get("title", "")
        row.alt = data.get("alt", "")
        row.content_type = data.get("content_type", "application/octet-stream")
        row.path = data.get("path", "")
        session.commit()


def delete_media(filename: str) -> bool:
    with SessionLocal() as session:
        row = session.scalar(select(Media).where(Media.filename == filename))
        if not row:
            return False
        session.delete(row)
        session.commit()
        return True


# ---------- Submissions ----------

def add_submission(kind: str, data: dict[str, Any], email_sent: bool = False) -> None:
    with SessionLocal() as session:
        session.add(Submission(kind=kind, data_json=data, email_sent=email_sent))
        session.commit()


def list_submissions(limit: int = 200) -> list[dict[str, Any]]:
    with SessionLocal() as session:
        rows = session.scalars(
            select(Submission).order_by(Submission.created_at.desc()).limit(limit)
        ).all()
        return [
            {
                "id": r.id,
                "kind": r.kind,
                "data": r.data_json,
                "email_sent": r.email_sent,
                "created_at": r.created_at.isoformat(),
            }
            for r in rows
        ]

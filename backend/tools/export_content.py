"""Export the local content database to a git-trackable snapshot.

Run from backend/:
    .venv\\Scripts\\python.exe tools/export_content.py

Writes backend/content.json and copies admin-uploaded media into
backend/content_media/. Static media under backend/storage/media/ is already
tracked by git, so only those two things need to be committed.
"""
from __future__ import annotations

import json
import shutil
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

BACKEND = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND))

from app import store  # noqa: E402

SNAPSHOT = BACKEND / "content.json"
MEDIA_SNAPSHOT = BACKEND / "content_media"
DATA_MEDIA_PREFIX = "data/media/"
STATIC_MEDIA_PREFIX = "storage/media/"


def _relative_to_backend(path_str: str) -> str | None:
    """Return a backend-relative POSIX path for a stored media path."""
    if not path_str:
        return None
    try:
        return Path(path_str).resolve().relative_to(BACKEND.resolve()).as_posix()
    except (ValueError, OSError):
        # Stored path belongs to another machine (e.g. imported snapshot).
        return None


def _media_rel(filename: str, stored_path: str) -> str:
    """Pick a stable, machine-independent path for a media item."""
    rel = _relative_to_backend(stored_path)
    if rel:
        return rel
    # Fallback for paths that no longer resolve on this machine.
    if filename and (BACKEND / STATIC_MEDIA_PREFIX / filename).exists():
        return f"{STATIC_MEDIA_PREFIX}{filename}"
    return f"{DATA_MEDIA_PREFIX}{filename}" if filename else ""


def export_pages() -> list[dict[str, Any]]:
    pages = []
    for summary in store.list_pages():
        page = store.get_page(summary["slug"])
        if page is None:
            continue
        pages.append(
            {
                "slug": page["slug"],
                "title": page["title"],
                "path": page["path"],
                "sections": page["sections"],
                "forms": page["forms"],
            }
        )
    return pages


def export_media() -> list[dict[str, Any]]:
    MEDIA_SNAPSHOT.mkdir(parents=True, exist_ok=True)
    entries: list[dict[str, Any]] = []

    for summary in store.list_media():
        item = store.get_media(summary["filename"])
        if item is None:
            continue
        rel = _media_rel(item.filename, item.path)
        entries.append(
            {
                "filename": item.filename,
                "title": item.title or "",
                "alt": item.alt or "",
                "content_type": item.content_type or "application/octet-stream",
                "rel_path": rel,
            }
        )

        if rel.startswith(DATA_MEDIA_PREFIX):
            source = BACKEND / rel
            if source.exists():
                dest = MEDIA_SNAPSHOT / rel[len(DATA_MEDIA_PREFIX) :]
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, dest)
            else:
                print(f"WARNING: media file missing, skipped: {source}")

    return entries


def main() -> None:
    snapshot = {
        "version": 1,
        "exported_at": datetime.now(timezone.utc).isoformat(),
        "pages": export_pages(),
        "menu": store.get_menu(),
        "settings": store.get_settings(),
        "media": export_media(),
    }

    SNAPSHOT.write_text(
        json.dumps(snapshot, indent=2, ensure_ascii=False) + "\n",
        encoding="utf-8",
    )

    print(f"Wrote {SNAPSHOT}")
    print(f"  pages:    {len(snapshot['pages'])}")
    print(f"  media:    {len(snapshot['media'])}")
    print(f"  settings: {len(snapshot['settings'])}")
    print(f"  menu:     {len(snapshot['menu'])} items")
    print("Commit content.json and content_media/ to share this content.")


if __name__ == "__main__":
    main()

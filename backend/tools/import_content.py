"""Import a git-tracked content snapshot into the local content database.

Run from backend/:
    .venv\\Scripts\\python.exe tools/import_content.py

This is idempotent: it upserts pages, menu, settings and media, so it is safe
to re-run. It overwrites local content with the snapshot, so export your own
changes first if you intend to share them.
"""
from __future__ import annotations

import json
import shutil
import sys
from pathlib import Path
from typing import Any

BACKEND = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND))

from app import store  # noqa: E402

SNAPSHOT = BACKEND / "content.json"
MEDIA_SNAPSHOT = BACKEND / "content_media"
DATA_MEDIA_PREFIX = "data/media/"
STATIC_MEDIA_PREFIX = "storage/media/"


def _read_snapshot() -> dict[str, Any]:
    if not SNAPSHOT.exists():
        raise SystemExit(
            f"Snapshot not found: {SNAPSHOT}\n"
            "Run 'python tools/export_content.py' first, then pull the shared snapshot."
        )
    try:
        data = json.loads(SNAPSHOT.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        raise SystemExit(f"Invalid snapshot JSON: {exc}") from exc
    if not isinstance(data, dict):
        raise SystemExit("Snapshot must be a JSON object.")
    return data


def import_pages(pages: list[dict[str, Any]]) -> None:
    for page in pages:
        store.upsert_page(page)
    print(f"pages:    {len(pages)}")


def import_media(media: list[dict[str, Any]]) -> None:
    for entry in media:
        filename = entry.get("filename", "")
        rel = entry.get("rel_path") or f"{DATA_MEDIA_PREFIX}{filename}"
        local_path = BACKEND / rel

        if rel.startswith(DATA_MEDIA_PREFIX):
            source = MEDIA_SNAPSHOT / rel[len(DATA_MEDIA_PREFIX) :]
            if source.exists():
                local_path.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(source, local_path)
            else:
                print(f"WARNING: snapshot media file missing: {source}")
        elif not local_path.exists() and filename:
            static_fallback = BACKEND / STATIC_MEDIA_PREFIX / filename
            if static_fallback.exists():
                local_path = static_fallback

        store.upsert_media(
            {
                "filename": filename,
                "title": entry.get("title", ""),
                "alt": entry.get("alt", ""),
                "content_type": entry.get("content_type", "application/octet-stream"),
                "path": str(local_path),
            }
        )
    print(f"media:    {len(media)}")


def main() -> None:
    data = _read_snapshot()
    store.init_db()

    import_pages(data.get("pages", []))
    store.upsert_menu("main", data.get("menu", []))
    print(f"menu:     {len(data.get('menu', []))} items")

    settings = data.get("settings", {})
    store.set_settings(settings)
    print(f"settings: {len(settings)}")

    import_media(data.get("media", []))

    print("Import complete. Rebuild the frontend: cd frontend && npm run build")


if __name__ == "__main__":
    main()

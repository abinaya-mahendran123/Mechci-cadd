"""One-time migration: WordPress (MySQL) -> Python-owned PostgreSQL store.

Reads the old site read-only, normalizes Elementor JSON with the same parser
the API already uses, copies uploads into local storage, and writes pages,
menus, media and settings into PostgreSQL. Safe to re-run (upserts).
"""
from __future__ import annotations

import html
import os
import re
import shutil
import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND))

from app.config import settings  # noqa: E402
from app.db import query, t  # noqa: E402
from app.elementor import parse_elementor_data  # noqa: E402
from app.site_info import SITE_INFO  # noqa: E402
from app import store  # noqa: E402

WP_ROOT = Path(os.getenv("WP_ROOT", r"D:\mechci-local\www"))
UPLOADS = WP_ROOT / "wp-content" / "uploads"
MEDIA_DEST = BACKEND / "storage" / "media"
BACKUPS = BACKEND / "backups"

UPLOAD_RE = re.compile(r"(?:https?://[^/\s]+)?/wp-content/uploads/([^\s\"'\)]+)")


ORIGIN_RE = re.compile(r"https?://(?:localhost:8000|(?:www\.)?mechci\.com)(/[^\s\"'\)]*)")


def rewrite_urls(value):
    if isinstance(value, str):
        def repl(match):
            path = match.group(1).rstrip(".,;")
            return f"/media/{path}"
        value = UPLOAD_RE.sub(repl, value)
        # Internal page links become React Router paths.
        value = ORIGIN_RE.sub(lambda m: m.group(1), value)
        return value
    if isinstance(value, list):
        return [rewrite_urls(v) for v in value]
    if isinstance(value, dict):
        return {k: rewrite_urls(v) for k, v in value.items()}
    return value


def copy_uploads() -> int:
    if not UPLOADS.exists():
        print(f"WARNING: uploads directory not found: {UPLOADS}")
        return 0
    count = 0
    for source in UPLOADS.rglob("*"):
        if not source.is_file():
            continue
        if source.suffix.lower() in {".php", ".htaccess"}:
            continue
        rel = source.relative_to(UPLOADS).as_posix()
        target = MEDIA_DEST / rel
        target.parent.mkdir(parents=True, exist_ok=True)
        if not target.exists() or target.stat().st_size != source.stat().st_size:
            shutil.copy2(source, target)
        store.upsert_media({
            "filename": rel,
            "title": source.stem,
            "alt": "",
            "content_type": "application/octet-stream",
            "path": str(target),
        })
        count += 1
    return count


def backup_database_dump() -> None:
    BACKUPS.mkdir(parents=True, exist_ok=True)
    candidates = list(WP_ROOT.glob("*.sql"))
    if candidates:
        source = max(candidates, key=lambda p: p.stat().st_size)
        target = BACKUPS / "wordpress-dump.sql"
        if not target.exists():
            shutil.copy2(source, target)
            print(f"Saved database dump to {target}")


def collect_forms(sections) -> list[dict]:
    forms = []
    for section in sections:
        for column in section.get("columns", []):
            for widget in column.get("widgets", []):
                if widget.get("type") == "form":
                    forms.append({"section_id": section.get("id"), **widget})
            for child in column.get("children", []):
                for sub in child.get("columns", []):
                    for widget in sub.get("widgets", []):
                        if widget.get("type") == "form":
                            forms.append({"section_id": section.get("id"), **widget})
    return forms


def migrate_pages() -> int:
    rows = query(
        f"SELECT ID, post_name, post_title FROM {t('posts')} "
        "WHERE post_type = 'page' AND post_status = 'publish'"
    )
    for row in rows:
        meta = query(
            f"SELECT meta_value FROM {t('postmeta')} "
            "WHERE post_id = %s AND meta_key = '_elementor_data' LIMIT 1",
            (row["ID"],),
        )
        raw = meta[0]["meta_value"] if meta else None
        sections = rewrite_urls(parse_elementor_data(raw))
        forms = rewrite_urls(collect_forms(sections))
        slug = row["post_name"]
        store.upsert_page({
            "slug": slug,
            "title": html.unescape(row["post_title"]),
            "path": "/" if slug == "home" else f"/{slug}/",
            "sections": sections,
            "forms": forms,
        })
    return len(rows)


def migrate_menu() -> int:
    term = query(
        f"SELECT t.term_id FROM {t('terms')} t "
        f"JOIN {t('term_taxonomy')} tt ON tt.term_id = t.term_id "
        "WHERE t.slug = %s AND tt.taxonomy = 'nav_menu' LIMIT 1",
        ("new-main-menu-msk",),
    )
    if not term:
        return 0
    items = query(
        f"SELECT p.ID, p.post_title FROM {t('posts')} p "
        f"JOIN {t('term_relationships')} tr ON tr.object_id = p.ID "
        "WHERE tr.term_taxonomy_id = %s AND p.post_type = 'nav_menu_item' "
        "AND p.post_status = 'publish' ORDER BY p.menu_order ASC",
        (term[0]["term_id"],),
    )
    if not items:
        return 0

    ids = [int(x["ID"]) for x in items]
    placeholders = ",".join(["%s"] * len(ids))
    meta_rows = query(
        f"SELECT post_id, meta_key, meta_value FROM {t('postmeta')} "
        f"WHERE post_id IN ({placeholders})",
        tuple(ids),
    )
    meta: dict[int, dict[str, str]] = {}
    for m in meta_rows:
        meta.setdefault(int(m["post_id"]), {})[m["meta_key"]] = m["meta_value"]

    pages = query(
        f"SELECT ID, post_name, post_title FROM {t('posts')} "
        "WHERE post_type = 'page' AND post_status = 'publish'"
    )
    slugs = {int(p["ID"]): p["post_name"] for p in pages}
    titles = {int(p["ID"]): html.unescape(p["post_title"] or "") for p in pages}

    nodes = {}
    for item in items:
        iid = int(item["ID"])
        m = meta.get(iid, {})
        object_type = m.get("_menu_item_object", "custom")
        object_id = int(m.get("_menu_item_object_id", 0) or 0)
        url = m.get("_menu_item_url", "")
        if object_type == "page" and not url:
            slug = slugs.get(object_id, "")
            url = "/" if slug == "home" else f"/{slug}/"
        elif not url:
            url = "#"
        label = html.unescape(item["post_title"] or "")
        if not label and object_type == "page":
            label = titles.get(object_id, "")
        nodes[iid] = {
            "id": iid,
            "label": label,
            "url": url,
            "parent": int(m.get("_menu_item_menu_item_parent", 0) or 0),
            "children": [],
        }

    roots = []
    for iid, node in nodes.items():
        parent = node["parent"]
        if parent in nodes:
            nodes[parent]["children"].append(node)
        else:
            roots.append(node)

    store.upsert_menu("main", roots)
    return len(roots)


def migrate_settings() -> None:
    options = query(
        f"SELECT option_name, option_value FROM {t('options')} "
        "WHERE option_name IN ('blogname','blogdescription')"
    )
    values = dict(SITE_INFO)
    values["name"] = "MECHCI"
    values["description"] = ""
    for option in options:
        if option["option_name"] == "blogname":
            values["name"] = html.unescape(option["option_value"] or "MECHCI")
        elif option["option_name"] == "blogdescription":
            values["description"] = html.unescape(option["option_value"] or "")
    store.set_settings(values)


def main() -> None:
    store.init_db()
    backup_database_dump()
    print("Copying uploads…")
    media_count = copy_uploads()
    print(f"  {media_count} media files")
    print("Migrating pages…")
    page_count = migrate_pages()
    print(f"  {page_count} pages")
    print("Migrating menu…")
    menu_count = migrate_menu()
    print(f"  {menu_count} root items")
    print("Migrating site settings…")
    migrate_settings()
    print("Done. WordPress is no longer needed at runtime.")


if __name__ == "__main__":
    main()

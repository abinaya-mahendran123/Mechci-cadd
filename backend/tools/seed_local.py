"""Seed local SQLite/Postgres with MECHCI pages, menu and site settings.

Run from backend/:
  .venv\\Scripts\\python.exe tools/seed_local.py
"""
from __future__ import annotations

import sys
from pathlib import Path

BACKEND = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND))

from app import store  # noqa: E402
from app.site_info import SITE_INFO  # noqa: E402
from app.store import init_db  # noqa: E402

PAGES = [
    {"slug": "home", "title": "Home", "path": "/", "sections": [], "forms": []},
    {"slug": "about-us", "title": "About Us", "path": "/about-us/", "sections": [], "forms": []},
    {"slug": "services", "title": "Services", "path": "/services/", "sections": [], "forms": []},
    {"slug": "contact-us", "title": "Contact Us", "path": "/contact-us/", "sections": [], "forms": []},
    {"slug": "our-clients", "title": "Our Clients", "path": "/our-clients/", "sections": [], "forms": []},
    {"slug": "staffing", "title": "Solutions", "path": "/staffing/", "sections": [], "forms": []},
    {"slug": "resume", "title": "Careers", "path": "/resume/", "sections": [], "forms": []},
    {"slug": "process-engineering", "title": "Process Engineering", "path": "/process-engineering/", "sections": [], "forms": []},
    {"slug": "piping-engineering", "title": "Piping Engineering", "path": "/piping-engineering/", "sections": [], "forms": []},
    {"slug": "mechanical-engineering", "title": "Mechanical Engineering", "path": "/mechanical-engineering/", "sections": [], "forms": []},
    {"slug": "civil-structural", "title": "Civil & Structural", "path": "/civil-structural/", "sections": [], "forms": []},
    {"slug": "process-safety-hse", "title": "Process Safety / HSE", "path": "/process-safety-hse/", "sections": [], "forms": []},
    {"slug": "electrical", "title": "Electrical", "path": "/electrical/", "sections": [], "forms": []},
    {"slug": "feed-engineering", "title": "FEED Engineering", "path": "/feed-engineering/", "sections": [], "forms": []},
    {"slug": "pre-bid-engineering", "title": "Pre-bid Engineering", "path": "/pre-bid-engineering/", "sections": [], "forms": []},
    {"slug": "basic-engineering", "title": "Basic Engineering", "path": "/basic-engineering/", "sections": [], "forms": []},
]

MENU = [
    {"id": 1, "label": "Home", "url": "/", "children": []},
    {"id": 2, "label": "About Us", "url": "/about-us/", "children": []},
    {
        "id": 3,
        "label": "Services",
        "url": "/services/",
        "children": [
            {"id": 31, "label": "FEED Engineering", "url": "/feed-engineering/", "children": []},
            {"id": 32, "label": "Pre-bid Engineering", "url": "/pre-bid-engineering/", "children": []},
            {"id": 33, "label": "Basic Engineering", "url": "/basic-engineering/", "children": []},
            {"id": 34, "label": "Process Engineering", "url": "/process-engineering/", "children": []},
            {"id": 35, "label": "Piping Engineering", "url": "/piping-engineering/", "children": []},
            {"id": 36, "label": "Mechanical Engineering", "url": "/mechanical-engineering/", "children": []},
            {"id": 37, "label": "Civil & Structural", "url": "/civil-structural/", "children": []},
            {"id": 38, "label": "Electrical", "url": "/electrical/", "children": []},
            {"id": 39, "label": "Process Safety / HSE", "url": "/process-safety-hse/", "children": []},
        ],
    },
    {"id": 4, "label": "Our Clients", "url": "/our-clients/", "children": []},
    {"id": 5, "label": "Solutions", "url": "/staffing/", "children": []},
    {"id": 6, "label": "Careers", "url": "/resume/", "children": []},
    {"id": 7, "label": "Contact Us", "url": "/contact-us/", "children": []},
]


def main() -> None:
    init_db()
    for page in PAGES:
        store.upsert_page(page)
        print(f"page: {page['slug']}")
    store.upsert_menu("main", MENU)
    print("menu: main")
    values = dict(SITE_INFO)
    values["name"] = "MECHCI"
    values["description"] = "Engineering design and consultancy for energy and industrial projects."
    store.set_settings(values)
    print("settings: site_info")
    print(f"Done. Pages: {len(store.list_pages())}")


if __name__ == "__main__":
    main()

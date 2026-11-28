# MECHCI FastAPI backend (PostgreSQL)

Serves content and forms for the React frontend. The content store is now a
Python-owned PostgreSQL database; WordPress is only a one-time migration
source and is no longer required at runtime.

## Run

One-time setup (this Python has no stdlib `venv`, so `virtualenv` is used):

```powershell
python -m pip install virtualenv
python -m virtualenv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
```

Start the API:

```powershell
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

- API docs: http://127.0.0.1:8001/docs
- Admin: http://127.0.0.1:8001/admin (Basic auth: user `admin`, password from `ADMIN_PASSWORD_HASH` in `.env`)
- Built React app served at `/` when `frontend/dist` exists
- Uploaded media served at `/media/...`

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Health check |
| GET | `/api/site` | Site name, phones, emails, addresses, social links |
| GET | `/api/menus/main` | Menu tree |
| GET | `/api/pages` | All pages (slug/title/path) |
| GET | `/api/pages/{slug}` | Page sections + form definitions |
| GET | `/api/media/{filename}` | Media file |
| POST | `/api/forms/contact` | Contact enquiry |
| POST | `/api/forms/resume` | Resume submission with CV upload |

## Database

Connection via `DATABASE_URL` in `.env`. Tables are created automatically on
startup by `app/store.py`: `pages`, `menus`, `media`, `site_settings`,
`submissions`.

## Admin

`/admin` lets you edit page section/forms JSON, the menu, site settings, media
and submissions. Credentials are HTTP Basic: `ADMIN_USER` plus a PBKDF2 hash in
`ADMIN_PASSWORD_HASH`. Generate a hash with:

```powershell
.venv\Scripts\python.exe tools/hash_password.py YOUR_PASSWORD
```

## Migration (already performed)

`tools/migrate_from_wordpress.py` copied pages, menus, media and settings from
the old WordPress MySQL database into PostgreSQL and saved a SQL dump to
`backups/wordpress-dump.sql`. It is idempotent and can be re-run while the old
MySQL server is still available.

## Forms

Submitted forms are stored in the `submissions` table and delivered by SMTP
when configured. Without SMTP, messages are also logged to
`data/submissions.jsonl`. CV uploads are saved to `data/uploads/` with
generated names (PDF/DOC/DOCX, max 10 MB).

# MECHCI — React + Python (PostgreSQL)

Full Python-owned stack redesign of `mechci.com`:

- **Frontend:** React 18 + Vite, Finixpa visual design system
- **Backend:** FastAPI + PostgreSQL
- **CMS:** None. WordPress was migrated once and removed.

## Run

### One-time backend setup (virtual environment)

```powershell
cd 'D:\Mechi cad\backend'
python -m venv .venv
# If your Python has no venv module, use: python -m pip install virtualenv; python -m virtualenv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
```

### Start the servers

```powershell
# API (also serves the built React app and /media)
cd 'D:\Mechi cad\backend'
.venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8001

# React development (separate terminal)
cd 'D:\Mechi cad\frontend'
npm run dev
```

- React dev: http://localhost:5173 (`/media` is proxied to the API)
- API/docs: http://127.0.0.1:8001/docs
- Admin: http://127.0.0.1:8001/admin — user `admin`, password `Admin@2026` (change it, see below)
- Production-style single origin: http://127.0.0.1:8001 after `npm run build`

## Configuration

- `backend/.env` — `DATABASE_URL`, admin credentials, CORS, SMTP, upload limits
- `frontend/.env` — `VITE_API_URL`

To change the admin password:

```powershell
cd 'D:\Mechi cad\backend'
.venv\Scripts\python.exe tools/hash_password.py NEW_PASSWORD
# paste the hash into .env as ADMIN_PASSWORD_HASH, then restart the API
```

## Data

Content lives in PostgreSQL (`pages`, `menus`, `media`, `site_settings`,
`submissions`). Uploaded files live in `backend/storage/media/`. A snapshot of
the old WordPress database is kept at `backend/backups/wordpress-dump.sql`.

## Editing content

Use `/admin` to edit page JSON (sections and forms), the menu, site settings,
uploads and submissions. Visual editing through Elementor no longer exists.

## Validation completed

- All 16 routes render with real content and no console errors.
- Contact and resume forms (including CV upload) store submissions in PostgreSQL.
- Site renders correctly with the WordPress web server stopped.
- `npm run build` succeeds; FastAPI serves the built app and media files.

# MECHCI React frontend

React + Vite frontend using the Finixpa visual design system and real MECHCI
content fetched from the FastAPI backend.

## Run

```powershell
npm run dev
```

Open http://localhost:5173. The backend must be running at `VITE_API_URL`
(default `http://127.0.0.1:8001`).

## Keeping the UI identical across machines

`dist/` is gitignored, so a plain `git pull` leaves a stale build behind and the
backend (port 8001) will serve the old UI. Always launch the app with `start.cmd`
from the repository root — it rebuilds `dist/` from the pulled source before
starting the servers, so port 8001 never serves stale UI.

Use **http://localhost:5173** as the canonical site URL. The Vite dev server
serves the live source directly, so it is correct even if someone forgets to
rebuild. Use port 8001 only for the API and `/admin`.

Everyone must use the same `VITE_API_URL`: copy `.env.example` to `.env` and keep
the value identical on each machine (`.env` itself is gitignored).

## How it works

- `src/api.js` — calls `/api/site`, `/api/menus/main`, `/api/pages`,
  `/api/pages/{slug}` and the form endpoints.
- `src/App.jsx` — fetches site data once and registers a route for every
  published WordPress page returned by the API.
- `src/components/PageRenderer.jsx` — renders the homepage hero plus a generic
  section/column/widget layout for all 16 pages. Elementor is used only as a
  content source; visuals come from the Finixpa stylesheet in `public/assets`.
- `src/components/Widgets.jsx` — renders headings, text, images, buttons, icon
  boxes, checklists, counters, carousels, testimonials and Elementor forms.
- `src/components/Header.jsx` / `Footer.jsx` — live WordPress menu and real
  MECHCI contact details from `/api/site`.
- `src/styles.css` — adapts the Finixpa design system to API-driven content.

## Forms

Contact and resume forms are rendered from the live Elementor form field
definitions in the page payload. They submit to the Python backend; no form
markup or field labels are hardcoded.

## Build

```powershell
npm run build
```

The generated `dist/` is served automatically by the FastAPI app when present.

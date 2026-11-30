# Content sync (snapshot in git)

Site content is stored in a local database (`backend/.env` → `DATABASE_URL`),
**not** in the git repository. Two people on the same branch can therefore see
different content. These scripts sync the content through a tracked snapshot:

- `content.json` — pages, menu, settings and media metadata
- `content_media/` — files uploaded through the admin panel (static files in
  `backend/storage/media/` are already tracked and are not duplicated)

Form submissions (`submissions` table, `data/submissions.jsonl`) and `.env`
secrets are intentionally **not** included.

## Commands

Run from `backend/`:

```bat
:: Export your current content into the snapshot
.venv\Scripts\python.exe tools\export_content.py

:: Apply the snapshot to your local database
.venv\Scripts\python.exe tools\import_content.py
```

## Workflow

1. Edit content in the admin panel.
2. Run `export_content.py`.
3. Commit `content.json` and `content_media/`, then push:
   ```bat
   git add backend/content.json backend/content_media
   git commit -m "content: update site snapshot"
   git push
   ```
4. Teammate runs `git pull`, then `import_content.py`.
5. Rebuild the frontend (`frontend/dist/` is gitignored):
   ```bat
   cd frontend && npm run build
   ```

## Notes

- `import_content.py` is idempotent (upserts only) and safe to re-run. It applies
  whatever is in `content.json`, so **export your own changes before importing**
  if you want to keep them.
- Deletions are not propagated automatically: pages/media removed from the DB
  will remain until removed from the snapshot and pruned manually.
- Coordinate who exports — a single `content.json` means simultaneous edits can
  produce a merge conflict.
- Media paths in `content.json` are stored relative to `backend/` and rewritten
  to the local machine on import, so absolute Windows paths never leak across PCs.

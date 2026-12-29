# History Tutor Backend — demo mode

This branch changes the backend to a **non-collecting demo mode** and includes a Render Blueprint.

## What it does

- `GET /health` returns a simple health response.
- `POST /api/demo-lead` accepts an optional `goal` string and returns a demo acknowledgement.
- `POST /api/lead` returns HTTP 410 Gone. The old personal-data collection endpoint is disabled.
- CORS is restricted to the exact origins listed in `ALLOWED_ORIGINS`.
- JSON request bodies are limited to 8 KB.

## Privacy behaviour

The demo endpoint does **not** write visitor data to Neon, send anything to Telegram, or log request bodies. It does not collect names, phone numbers, email addresses, comments, or IP addresses in application code.

The existing Neon database is not used by this demo backend. No database records are created or deleted.

## Deploy on Render

The root `render.yaml` defines a Node web service:

- Build command: `npm ci`
- Start command: `npm start`
- Health check: `/health`
- Node version: pinned in `.node-version` to `22.19.0`
- Plan: Free

To deploy:

1. Open Render Dashboard → **New** → **Blueprint**.
2. Connect the GitHub repository `sulersonic-cmyk/history-tutor-backend`.
3. Select branch `backend/demo-safe-mode` (after the PR branch is available).
4. Render reads `render.yaml`. When prompted for `ALLOWED_ORIGINS`, enter the exact frontend origin, e.g. `https://your-site.vercel.app` (no trailing slash). For local testing, add `http://localhost:3000` separated by a comma.
5. Review the Blueprint plan and deploy it. Render creates the service and assigns its own `https://<service-name>.onrender.com` URL.

Do not set `DATABASE_URL` or Telegram credentials for this demo backend. Render provides `PORT` automatically.

## Test

After deployment, open:

```
https://YOUR-RENDER-SERVICE.onrender.com/health
```

Expected response:

```json
{"ok":true,"service":"history-tutor-backend","mode":"demo"}
```

Test the demo endpoint:

```bash
curl -X POST https://YOUR-RENDER-SERVICE.onrender.com/api/demo-lead \
  -H "Content-Type: application/json" \
  -d '{"goal":"ЕГЭ"}'
```

The response confirms the demo interaction; no visitor data is saved.

## Important

This is intentionally **not a production lead-collection backend**. Before accepting real customer enquiries, decide where Russian users' personal data will be collected and stored, implement the required consent and retention controls, and review the applicable personal-data requirements. Do not re-enable the old endpoint merely by changing the frontend.

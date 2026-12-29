# History Tutor Backend — demo mode

This branch changes the backend to a **non-collecting demo mode**.

## What it does

- `GET /health` returns a simple health response.
- `POST /api/demo-lead` accepts an optional `goal` string and returns a demo acknowledgement.
- `POST /api/lead` returns HTTP 410 Gone. The old personal-data collection endpoint is disabled.
- CORS is restricted to the exact origins listed in `ALLOWED_ORIGINS`.
- JSON request bodies are limited to 8 KB.

## Privacy behaviour

The demo endpoint does **not** write visitor data to Neon, send anything to Telegram, or log request bodies. It does not collect names, phone numbers, email addresses, comments, or IP addresses in application code.

This means the existing Neon database is not used by this demo backend. No database records are created or deleted.

## Render environment

Set:

- `ALLOWED_ORIGINS` — comma-separated frontend origins, for example `https://your-site.vercel.app,http://localhost:3000`.
- `PORT` is normally provided by Render automatically.

No `DATABASE_URL`, Telegram token, chat ID, or Telegram proxy is required in demo mode.

## Test

After deployment:

```bash
curl https://YOUR-RENDER-SERVICE.onrender.com/health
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

import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;

const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:3000,http://127.0.0.1:3000')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.disable('x-powered-by');

app.use(cors({
  origin(origin, callback) {
    // Requests without Origin are usually health checks or local command-line calls.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(new Error('Origin is not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
  optionsSuccessStatus: 204,
}));

app.use(express.json({ limit: '8kb' }));

app.get('/health', (_req, res) => {
  res.status(200).json({
    ok: true,
    service: 'history-tutor-backend',
    mode: 'demo',
  });
});

// Demo endpoint: intentionally does not store or forward names, contacts,
// comments, IP addresses, or any other visitor-submitted personal data.
app.post('/api/demo-lead', (req, res) => {
  const goal = typeof req.body?.goal === 'string'
    ? req.body.goal.trim().slice(0, 80)
    : '';

  // Do not log request bodies. The endpoint only acknowledges a demo interaction.
  res.status(200).json({
    ok: true,
    demo: true,
    received: Boolean(goal),
    message: 'Демонстрационная отправка обработана. Данные не сохранялись.',
  });
});

// The old endpoint accepted personal data and wrote it to the database / Telegram.
// Disable it explicitly so old frontend versions cannot silently keep collecting it.
app.post('/api/lead', (_req, res) => {
  res.status(410).json({
    ok: false,
    error: 'Этот endpoint отключён в демо-режиме. Используйте /api/demo-lead.',
  });
});

app.use((err, _req, res, _next) => {
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ ok: false, error: 'Слишком большой запрос.' });
  }

  if (err?.message === 'Origin is not allowed by CORS') {
    return res.status(403).json({ ok: false, error: 'Origin is not allowed.' });
  }

  if (err instanceof SyntaxError && 'body' in err) {
    return res.status(400).json({ ok: false, error: 'Некорректный JSON.' });
  }

  console.error('Request error:', err?.message || 'Unknown error');
  return res.status(500).json({ ok: false, error: 'Внутренняя ошибка сервера.' });
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`History Tutor demo backend listening on port ${PORT}`);
});

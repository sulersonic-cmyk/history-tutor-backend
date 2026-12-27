import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import { ProxyAgent, fetch as undiciFetch } from 'undici';
import schemaJson from './prisma/schema.json' with { type: 'json' };

dotenv.config();

const app = express();

const contract = contractFromJson(schemaJson);
const prisma = postgres({
  contract,
  url: process.env.DATABASE_URL,
});

app.use(cors());
app.use(express.json());

app.post('/api/lead', async (req, res) => {
  const { name, contact, goal, comment, consent, website } = req.body;

  if (website) return res.json({ ok: true }); // honeypot

  if (!name || !contact || !consent) {
    return res.status(400).json({ error: 'Заполните обязательные поля' });
  }

  // 1. Сохраняем заявку в базу — это обязательно
  try {
    await prisma.orm.public.Lead.create({
      name,
      contact,
      goal,
      comment,
    });
  } catch (e) {
    console.error('DB ERROR:', e);
    return res.status(500).json({ error: 'Ошибка базы данных' });
  }

  // 2. Telegram — только если задан прокси (локально или на сервере с прокси)
  const proxyUrl = process.env.TELEGRAM_PROXY;

  if (proxyUrl) {
    try {
      const text = `Новая заявка:\nИмя: ${name}\nКонтакт: ${contact}\nЦель: ${goal}\nКомментарий: ${comment || '—'}`;
      const dispatcher = new ProxyAgent(proxyUrl);

      const tgRes = await undiciFetch(
        `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            chat_id: process.env.TELEGRAM_CHAT_ID,
            text,
          }),
          dispatcher,
        }
      );

      const tgJson = await tgRes.json();
      if (!tgJson.ok) {
        console.error('TELEGRAM API ERROR:', tgJson);
      }
    } catch (e) {
      // Заявка уже в базе — не роняем ответ из-за Telegram
      console.error('TELEGRAM ERROR:', e);
    }
  } else {
    console.log('Telegram: skipped (TELEGRAM_PROXY is not set)');
  }

  res.json({ ok: true });
});

const PORT = process.env.PORT || 3000;
const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`Backend running on port ${PORT}`);
});

server.on('error', (err) => {
  console.error('SERVER ERROR:', err);
});
const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const { ZodError } = require('zod');
const { authenticator } = require('otplib');
const config = require('./config');
const { initDatabase } = require('./db');
const { HttpError } = require('./utils/http');

// Accept codes from the previous and next 30 s window too (clock drift on phones).
authenticator.options = { window: 1 };

const app = express();
app.set('trust proxy', 1); // behind nginx: real client IP for the rate limiter

app.use(helmet());
app.use(cors({ origin: config.appUrl, credentials: true }));
app.use(express.json({ limit: '100kb' }));
app.use(cookieParser());

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Слишком много попыток, подождите 15 минут' },
});

// Brute-force protection for password and 2FA-code endpoints.
app.use(
  ['/api/auth/login', '/api/auth/register', '/api/auth/resend-verification', '/api/auth/verify', '/api/2fa'],
  authLimiter,
);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', require('./routes/auth'));
app.use('/api/2fa', require('./routes/twofa'));
app.use('/api/users', require('./routes/users'));
app.use('/api/events', require('./routes/events'));
app.use('/api/tickets', require('./routes/tickets'));

app.use('/api', (req, res) => res.status(404).json({ error: 'Маршрут не найден' }));

// Express 5 forwards errors from async handlers here.
app.use((err, req, res, next) => {
  if (err instanceof ZodError) {
    return res.status(400).json({ error: err.issues[0]?.message || 'Некорректные данные', issues: err.issues });
  }
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message, code: err.code });
  }
  if (err.code === '23505') {
    return res.status(409).json({ error: 'Такая запись уже существует (например, этот email занят)' });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Некорректный JSON' });
  }
  console.error(err);
  res.status(500).json({ error: 'Внутренняя ошибка сервера' });
});

initDatabase()
  .then(() => {
    app.listen(config.port, () => console.log(`EventHub API listening on port ${config.port}`));
  })
  .catch((err) => {
    console.error('Database initialisation failed:', err);
    process.exit(1);
  });

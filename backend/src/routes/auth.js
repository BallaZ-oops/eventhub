const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { authenticator } = require('otplib');
const { query } = require('../db');
const { validate } = require('../middleware/validate');
const { requireAuth } = require('../middleware/auth');
const { HttpError } = require('../utils/http');
const { sendVerificationEmail } = require('../services/mail');
const tokens = require('../services/tokens');
const { publicUser } = require('../utils/users');

const router = express.Router();

const email = z.string().trim().toLowerCase().email('Некорректный email');
const password = z.string().min(8, 'Пароль должен быть не короче 8 символов').max(100);

const registerSchema = z.object({
  name: z.string().trim().min(2, 'Имя слишком короткое').max(100),
  email,
  password,
  // Anyone may sign up as an organizer; only an admin can grant 'admin'.
  role: z.enum(['user', 'organizer']).default('user'),
});

const VERIFY_TTL_MS = 24 * 60 * 60 * 1000;

async function issueVerification(user) {
  const { token, hash } = tokens.createEmailToken();
  await query('UPDATE users SET verify_token_hash = $1, verify_expires = $2 WHERE id = $3', [
    hash,
    new Date(Date.now() + VERIFY_TTL_MS),
    user.id,
  ]);
  await sendVerificationEmail(user, token);
}

function signIn(res, user) {
  tokens.setRefreshCookie(res, user);
  res.json({ accessToken: tokens.signAccessToken(user), user: publicUser(user) });
}

// POST /api/auth/register
router.post('/register', validate(registerSchema), async (req, res) => {
  const { name, email, password, role } = req.body;
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)
     RETURNING id, name, email`,
    [name, email, hash, role],
  );
  await issueVerification(rows[0]);
  res.status(201).json({ message: 'Аккаунт создан. Проверьте почту, чтобы его активировать.' });
});

// POST /api/auth/verify  { token }
router.post('/verify', validate(z.object({ token: z.string().min(10) })), async (req, res) => {
  const { rows } = await query(
    `UPDATE users SET is_verified = TRUE, verify_token_hash = NULL, verify_expires = NULL, updated_at = NOW()
     WHERE verify_token_hash = $1 AND verify_expires > NOW()
     RETURNING id`,
    [tokens.hashToken(req.body.token)],
  );
  if (!rows[0]) throw new HttpError(400, 'Ссылка недействительна или устарела');
  res.json({ message: 'Email подтверждён. Теперь можно войти.' });
});

// POST /api/auth/resend-verification  { email }
router.post('/resend-verification', validate(z.object({ email })), async (req, res) => {
  const { rows } = await query('SELECT id, name, email, is_verified FROM users WHERE email = $1', [req.body.email]);
  if (rows[0] && !rows[0].is_verified) await issueVerification(rows[0]);
  // Same answer either way, so the endpoint does not reveal which emails are registered.
  res.json({ message: 'Если аккаунт существует и не активирован, письмо отправлено повторно.' });
});

// POST /api/auth/login  { email, password }
router.post('/login', validate(z.object({ email, password: z.string().min(1) })), async (req, res) => {
  const { rows } = await query('SELECT * FROM users WHERE email = $1', [req.body.email]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(req.body.password, user.password_hash))) {
    throw new HttpError(401, 'Неверный email или пароль');
  }
  if (!user.is_verified) {
    throw new HttpError(403, 'Сначала подтвердите email: ссылка пришла на почту', 'EMAIL_NOT_VERIFIED');
  }
  if (user.twofa_enabled) {
    return res.json({ twoFactorRequired: true, tempToken: tokens.signTwoFactorToken(user) });
  }
  signIn(res, user);
});

// POST /api/auth/login/2fa  { tempToken, code }
router.post(
  '/login/2fa',
  validate(z.object({ tempToken: z.string(), code: z.string().regex(/^\d{6}$/, 'Код состоит из 6 цифр') })),
  async (req, res) => {
    const payload = tokens.verifyTwoFactorToken(req.body.tempToken);
    if (!payload) throw new HttpError(401, 'Сессия входа истекла, войдите заново');
    const { rows } = await query('SELECT * FROM users WHERE id = $1', [Number(payload.sub)]);
    const user = rows[0];
    if (!user || !user.twofa_enabled || !authenticator.check(req.body.code, user.twofa_secret)) {
      throw new HttpError(401, 'Неверный код подтверждения');
    }
    signIn(res, user);
  },
);

// POST /api/auth/refresh: new access token from the httpOnly refresh cookie.
router.post('/refresh', async (req, res) => {
  const payload = tokens.verifyRefreshToken(req.cookies[tokens.REFRESH_COOKIE] || '');
  if (!payload) throw new HttpError(401, 'Сессия истекла', 'REFRESH_INVALID');
  const { rows } = await query('SELECT * FROM users WHERE id = $1', [Number(payload.sub)]);
  const user = rows[0];
  if (!user || user.token_version !== payload.tv) {
    tokens.clearRefreshCookie(res);
    throw new HttpError(401, 'Сессия истекла', 'REFRESH_INVALID');
  }
  signIn(res, user);
});

// POST /api/auth/logout: revokes every refresh token of the user.
router.post('/logout', async (req, res) => {
  const payload = tokens.verifyRefreshToken(req.cookies[tokens.REFRESH_COOKIE] || '');
  if (payload) {
    await query('UPDATE users SET token_version = token_version + 1 WHERE id = $1', [Number(payload.sub)]);
  }
  tokens.clearRefreshCookie(res);
  res.json({ message: 'Вы вышли из аккаунта' });
});

// GET /api/auth/me
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

module.exports = router;

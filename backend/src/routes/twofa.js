const express = require('express');
const { z } = require('zod');
const QRCode = require('qrcode');
const { authenticator } = require('otplib');
const { query } = require('../db');
const { requireAuth } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { HttpError } = require('../utils/http');

const router = express.Router();
router.use(requireAuth);

const codeSchema = z.object({ code: z.string().regex(/^\d{6}$/, 'Код состоит из 6 цифр') });

// POST /api/2fa/setup: creates a secret and returns a QR code for Google Authenticator.
router.post('/setup', async (req, res) => {
  if (req.user.twofa_enabled) throw new HttpError(400, '2FA уже включена');
  const secret = authenticator.generateSecret();
  await query('UPDATE users SET twofa_secret = $1 WHERE id = $2', [secret, req.user.id]);
  const otpauthUrl = authenticator.keyuri(req.user.email, 'EventHub', secret);
  const qr = await QRCode.toDataURL(otpauthUrl, { width: 240, margin: 1 });
  res.json({ secret, qr });
});

// POST /api/2fa/enable  { code }: confirms that the app is set up.
router.post('/enable', validate(codeSchema), async (req, res) => {
  const { rows } = await query('SELECT twofa_secret, twofa_enabled FROM users WHERE id = $1', [req.user.id]);
  const { twofa_secret: secret, twofa_enabled: enabled } = rows[0];
  if (enabled) throw new HttpError(400, '2FA уже включена');
  if (!secret) throw new HttpError(400, 'Сначала получите QR-код');
  if (!authenticator.check(req.body.code, secret)) throw new HttpError(400, 'Неверный код');
  await query('UPDATE users SET twofa_enabled = TRUE, updated_at = NOW() WHERE id = $1', [req.user.id]);
  res.json({ message: 'Двухфакторная аутентификация включена' });
});

// POST /api/2fa/disable  { code }
router.post('/disable', validate(codeSchema), async (req, res) => {
  const { rows } = await query('SELECT twofa_secret, twofa_enabled FROM users WHERE id = $1', [req.user.id]);
  if (!rows[0].twofa_enabled) throw new HttpError(400, '2FA не включена');
  if (!authenticator.check(req.body.code, rows[0].twofa_secret)) throw new HttpError(400, 'Неверный код');
  await query(
    'UPDATE users SET twofa_enabled = FALSE, twofa_secret = NULL, updated_at = NOW() WHERE id = $1',
    [req.user.id],
  );
  res.json({ message: 'Двухфакторная аутентификация отключена' });
});

module.exports = router;

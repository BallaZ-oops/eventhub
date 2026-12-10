const express = require('express');
const bcrypt = require('bcryptjs');
const { z } = require('zod');
const { query } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { HttpError, parseId } = require('../utils/http');
const { publicUser } = require('../utils/users');
const { clearRefreshCookie, setRefreshCookie } = require('../services/tokens');

const router = express.Router();
router.use(requireAuth);

const name = z.string().trim().min(2, 'Имя слишком короткое').max(100);
const email = z.string().trim().toLowerCase().email('Некорректный email');
const password = z.string().min(8, 'Пароль должен быть не короче 8 символов').max(100);
const role = z.enum(['user', 'organizer', 'admin']);

const USER_COLUMNS = 'id, name, email, role, is_verified, twofa_enabled, created_at';

/* ---------- Own profile ---------- */

// PATCH /api/users/me  { name?, currentPassword?, newPassword? }
router.patch(
  '/me',
  validate(
    z
      .object({ name: name.optional(), currentPassword: z.string().optional(), newPassword: password.optional() })
      .refine((b) => !b.newPassword || b.currentPassword, {
        message: 'Укажите текущий пароль',
        path: ['currentPassword'],
      }),
  ),
  async (req, res) => {
    const { name, currentPassword, newPassword } = req.body;
    let passwordHash = null;
    if (newPassword) {
      const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
      if (!(await bcrypt.compare(currentPassword, rows[0].password_hash))) {
        throw new HttpError(400, 'Текущий пароль неверный');
      }
      passwordHash = await bcrypt.hash(newPassword, 12);
    }
    const { rows } = await query(
      `UPDATE users SET
         name = COALESCE($1, name),
         password_hash = COALESCE($2, password_hash),
         -- A new password logs out every other session.
         token_version = token_version + CASE WHEN $2::text IS NOT NULL THEN 1 ELSE 0 END,
         updated_at = NOW()
       WHERE id = $3 RETURNING ${USER_COLUMNS}, token_version`,
      [name ?? null, passwordHash, req.user.id],
    );
    // Keep this session alive with a refresh token for the new version.
    if (passwordHash) setRefreshCookie(res, rows[0]);
    res.json({ user: publicUser(rows[0]) });
  },
);

// DELETE /api/users/me  { password }
router.delete('/me', validate(z.object({ password: z.string().min(1) })), async (req, res) => {
  const { rows } = await query('SELECT password_hash FROM users WHERE id = $1', [req.user.id]);
  if (!(await bcrypt.compare(req.body.password, rows[0].password_hash))) {
    throw new HttpError(400, 'Неверный пароль');
  }
  await query('DELETE FROM users WHERE id = $1', [req.user.id]);
  clearRefreshCookie(res);
  res.status(204).end();
});

/* ---------- Admin: CRUD over all users ---------- */

router.use(requireRole('admin'));

// GET /api/users?q=
router.get('/', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const { rows } = await query(
    `SELECT ${USER_COLUMNS} FROM users
     WHERE $1 = '' OR name ILIKE '%' || $1 || '%' OR email ILIKE '%' || $1 || '%'
     ORDER BY id`,
    [q],
  );
  res.json({ users: rows.map(publicUser) });
});

// GET /api/users/:id
router.get('/:id', async (req, res) => {
  const { rows } = await query(`SELECT ${USER_COLUMNS} FROM users WHERE id = $1`, [parseId(req.params.id)]);
  if (!rows[0]) throw new HttpError(404, 'Пользователь не найден');
  res.json({ user: publicUser(rows[0]) });
});

// POST /api/users: an admin-created account is verified right away.
router.post('/', validate(z.object({ name, email, password, role: role.default('user') })), async (req, res) => {
  const { name, email, password, role } = req.body;
  const hash = await bcrypt.hash(password, 12);
  const { rows } = await query(
    `INSERT INTO users (name, email, password_hash, role, is_verified)
     VALUES ($1, $2, $3, $4, TRUE) RETURNING ${USER_COLUMNS}`,
    [name, email, hash, role],
  );
  res.status(201).json({ user: publicUser(rows[0]) });
});

// PUT /api/users/:id
router.put(
  '/:id',
  validate(
    z.object({
      name: name.optional(),
      email: email.optional(),
      role: role.optional(),
      isVerified: z.boolean().optional(),
      password: password.optional(),
    }),
  ),
  async (req, res) => {
    const id = parseId(req.params.id);
    const { name, email, role, isVerified, password } = req.body;
    if (id === req.user.id && role && role !== 'admin') {
      throw new HttpError(400, 'Нельзя снять роль администратора с самого себя');
    }
    const passwordHash = password ? await bcrypt.hash(password, 12) : null;
    const { rows } = await query(
      `UPDATE users SET
         name = COALESCE($1, name),
         email = COALESCE($2, email),
         role = COALESCE($3, role),
         is_verified = COALESCE($4, is_verified),
         password_hash = COALESCE($5, password_hash),
         -- A role or password change logs the user out of every session.
         token_version = token_version + CASE WHEN $3::text IS NOT NULL OR $5::text IS NOT NULL THEN 1 ELSE 0 END,
         updated_at = NOW()
       WHERE id = $6 RETURNING ${USER_COLUMNS}`,
      [name ?? null, email ?? null, role ?? null, isVerified ?? null, passwordHash, id],
    );
    if (!rows[0]) throw new HttpError(404, 'Пользователь не найден');
    res.json({ user: publicUser(rows[0]) });
  },
);

// DELETE /api/users/:id
router.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id);
  if (id === req.user.id) throw new HttpError(400, 'Нельзя удалить самого себя');
  const { rowCount } = await query('DELETE FROM users WHERE id = $1', [id]);
  if (!rowCount) throw new HttpError(404, 'Пользователь не найден');
  res.status(204).end();
});

module.exports = router;

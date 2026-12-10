const { query } = require('../db');
const { verifyAccessToken } = require('../services/tokens');
const { HttpError } = require('../utils/http');

async function loadUser(req) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return null;
  const payload = verifyAccessToken(token);
  if (!payload) throw new HttpError(401, 'Токен недействителен или истёк', 'TOKEN_INVALID');
  const { rows } = await query(
    'SELECT id, name, email, role, is_verified, twofa_enabled, created_at FROM users WHERE id = $1',
    [Number(payload.sub)],
  );
  if (!rows[0]) throw new HttpError(401, 'Пользователь не найден', 'TOKEN_INVALID');
  return rows[0];
}

// Requires a valid access token; sets req.user.
async function requireAuth(req, res, next) {
  const user = await loadUser(req);
  if (!user) throw new HttpError(401, 'Нужно войти в аккаунт');
  req.user = user;
  next();
}

// Sets req.user when a valid token is sent, but lets anonymous requests through.
async function optionalAuth(req, res, next) {
  try {
    req.user = await loadUser(req);
  } catch {
    req.user = null;
  }
  next();
}

// Use after requireAuth.
const requireRole =
  (...roles) =>
  (req, res, next) => {
    if (!roles.includes(req.user.role)) throw new HttpError(403, 'Недостаточно прав');
    next();
  };

module.exports = { requireAuth, optionalAuth, requireRole };

const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const config = require('../config');

const REFRESH_COOKIE = 'refresh_token';

function signAccessToken(user) {
  return jwt.sign({ sub: String(user.id), role: user.role, type: 'access' }, config.jwtAccessSecret, {
    expiresIn: config.accessTtl,
  });
}

function signRefreshToken(user) {
  return jwt.sign(
    { sub: String(user.id), tv: user.token_version, type: 'refresh' },
    config.jwtRefreshSecret,
    { expiresIn: `${config.refreshTtlDays}d` },
  );
}

// Short-lived token proving the password step passed; exchanged for real tokens after the 2FA code.
function signTwoFactorToken(user) {
  return jwt.sign({ sub: String(user.id), type: '2fa' }, config.jwtAccessSecret, { expiresIn: '5m' });
}

// Returns the payload if the token is valid and of the expected type, otherwise null.
function verifyToken(token, secret, type) {
  try {
    const payload = jwt.verify(token, secret);
    return payload.type === type ? payload : null;
  } catch {
    return null;
  }
}

const verifyAccessToken = (t) => verifyToken(t, config.jwtAccessSecret, 'access');
const verifyRefreshToken = (t) => verifyToken(t, config.jwtRefreshSecret, 'refresh');
const verifyTwoFactorToken = (t) => verifyToken(t, config.jwtAccessSecret, '2fa');

function setRefreshCookie(res, user) {
  res.cookie(REFRESH_COOKIE, signRefreshToken(user), {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'strict',
    path: '/api/auth',
    maxAge: config.refreshTtlDays * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res) {
  res.clearCookie(REFRESH_COOKIE, { path: '/api/auth' });
}

// Random token for email links; only its hash is stored in the database.
function createEmailToken() {
  const token = crypto.randomBytes(32).toString('hex');
  return { token, hash: hashToken(token) };
}

function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

module.exports = {
  REFRESH_COOKIE,
  signAccessToken,
  signTwoFactorToken,
  verifyAccessToken,
  verifyRefreshToken,
  verifyTwoFactorToken,
  setRefreshCookie,
  clearRefreshCookie,
  createEmailToken,
  hashToken,
};

require('dotenv').config();

function required(name) {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Environment variable ${name} is required (see .env.example)`);
  }
  return value;
}

module.exports = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  databaseUrl: required('DATABASE_URL'),

  jwtAccessSecret: required('JWT_ACCESS_SECRET'),
  jwtRefreshSecret: required('JWT_REFRESH_SECRET'),
  accessTtl: process.env.JWT_ACCESS_TTL || '15m',
  refreshTtlDays: Number(process.env.JWT_REFRESH_TTL_DAYS || 7),
  // Set to true once the site is served over HTTPS.
  cookieSecure: process.env.COOKIE_SECURE === 'true',

  // Public URL of the frontend: used in email links.
  appUrl: (process.env.APP_URL || 'http://localhost:8080').replace(/\/$/, ''),

  // Gmail SMTP. Empty => emails are printed to the console (dev mode).
  gmailUser: process.env.GMAIL_USER || '',
  // Google shows app passwords in groups of four: spaces are dropped.
  gmailAppPassword: (process.env.GMAIL_APP_PASSWORD || '').replace(/\s+/g, ''),

  // First admin, created on startup if it does not exist yet.
  adminEmail: process.env.ADMIN_EMAIL || '',
  adminPassword: process.env.ADMIN_PASSWORD || '',
  adminName: process.env.ADMIN_NAME || 'Admin',
};

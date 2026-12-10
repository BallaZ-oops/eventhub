const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');
const config = require('./config');

const pool = new Pool({ connectionString: config.databaseUrl });

function query(text, params) {
  return pool.query(text, params);
}

// Runs fn(client) inside a transaction.
async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// The database container may still be starting: retry for ~30 s.
async function waitForDatabase() {
  for (let attempt = 1; ; attempt++) {
    try {
      await pool.query('SELECT 1');
      return;
    } catch (err) {
      if (attempt >= 15) throw err;
      console.log(`Waiting for database (${attempt}/15): ${err.message}`);
      await sleep(2000);
    }
  }
}

async function seedAdmin() {
  if (!config.adminEmail || !config.adminPassword) return;
  const email = config.adminEmail.toLowerCase();
  const existing = await query('SELECT id FROM users WHERE email = $1', [email]);
  if (existing.rowCount > 0) return;
  const hash = await bcrypt.hash(config.adminPassword, 12);
  await query(
    `INSERT INTO users (name, email, password_hash, role, is_verified)
     VALUES ($1, $2, $3, 'admin', TRUE)`,
    [config.adminName, email, hash],
  );
  console.log(`Admin account created: ${email}`);
}

async function initDatabase() {
  await waitForDatabase();
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await pool.query(schema);
  await seedAdmin();
}

module.exports = { pool, query, transaction, initDatabase };

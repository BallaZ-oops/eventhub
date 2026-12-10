const crypto = require('crypto');
const express = require('express');
const { z } = require('zod');
const { query, transaction } = require('../db');
const { requireAuth, optionalAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { HttpError, parseId } = require('../utils/http');
const { sendTicketEmail } = require('../services/mail');

const router = express.Router();

const CATEGORIES = ['concert', 'meetup', 'sport', 'workshop', 'party', 'other'];

const eventSchema = z.object({
  title: z.string().trim().min(3, 'Название слишком короткое').max(200),
  description: z.string().trim().max(5000).default(''),
  category: z.enum(CATEGORIES).default('other'),
  location: z.string().trim().min(2, 'Укажите место').max(255),
  startsAt: z.coerce.date({ message: 'Некорректная дата' }),
  capacity: z.coerce.number().int().min(1, 'Минимум 1 место').max(100000),
  imageUrl: z.union([z.string().trim().url('Некорректная ссылка на картинку'), z.literal('')]).optional(),
});

// Every event query returns the same shape, with the number of sold tickets.
const EVENT_SELECT = `
  SELECT e.*, u.name AS organizer_name,
         (SELECT COUNT(*)::int FROM tickets t WHERE t.event_id = e.id) AS tickets_sold
  FROM events e JOIN users u ON u.id = e.organizer_id`;

function toEvent(row) {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    category: row.category,
    location: row.location,
    startsAt: row.starts_at,
    capacity: row.capacity,
    imageUrl: row.image_url,
    organizerId: row.organizer_id,
    organizerName: row.organizer_name,
    ticketsSold: row.tickets_sold,
    seatsLeft: Math.max(row.capacity - row.tickets_sold, 0),
    createdAt: row.created_at,
  };
}

async function getEventRow(id) {
  const { rows } = await query(`${EVENT_SELECT} WHERE e.id = $1`, [id]);
  if (!rows[0]) throw new HttpError(404, 'Мероприятие не найдено');
  return rows[0];
}

function assertCanManage(user, eventRow) {
  if (user.role !== 'admin' && eventRow.organizer_id !== user.id) {
    throw new HttpError(403, 'Это мероприятие создал другой организатор');
  }
}

// GET /api/events?q=&category=&past=true
router.get('/', async (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const category = CATEGORIES.includes(req.query.category) ? req.query.category : '';
  const past = req.query.past === 'true';
  const { rows } = await query(
    `${EVENT_SELECT}
     WHERE ($1 = '' OR e.title ILIKE '%' || $1 || '%' OR e.location ILIKE '%' || $1 || '%')
       AND ($2 = '' OR e.category = $2)
       AND (CASE WHEN $3 THEN e.starts_at < NOW() ELSE e.starts_at >= NOW() END)
     ORDER BY e.starts_at ${past ? 'DESC' : 'ASC'}`,
    [q, category, past],
  );
  res.json({ events: rows.map(toEvent) });
});

// GET /api/events/mine: events created by the current organizer.
router.get('/mine', requireAuth, requireRole('organizer', 'admin'), async (req, res) => {
  const { rows } = await query(`${EVENT_SELECT} WHERE e.organizer_id = $1 ORDER BY e.starts_at DESC`, [
    req.user.id,
  ]);
  res.json({ events: rows.map(toEvent) });
});

// GET /api/events/:id
router.get('/:id', optionalAuth, async (req, res) => {
  const row = await getEventRow(parseId(req.params.id));
  let myTicket = null;
  if (req.user) {
    const t = await query('SELECT id, code, status FROM tickets WHERE event_id = $1 AND user_id = $2', [
      row.id,
      req.user.id,
    ]);
    myTicket = t.rows[0] || null;
  }
  res.json({ event: toEvent(row), myTicket });
});

// POST /api/events
router.post('/', requireAuth, requireRole('organizer', 'admin'), validate(eventSchema), async (req, res) => {
  const b = req.body;
  const { rows } = await query(
    `INSERT INTO events (title, description, category, location, starts_at, capacity, image_url, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
    [b.title, b.description, b.category, b.location, b.startsAt, b.capacity, b.imageUrl || null, req.user.id],
  );
  res.status(201).json({ event: toEvent(await getEventRow(rows[0].id)) });
});

// PUT /api/events/:id
router.put('/:id', requireAuth, requireRole('organizer', 'admin'), validate(eventSchema), async (req, res) => {
  const row = await getEventRow(parseId(req.params.id));
  assertCanManage(req.user, row);
  const b = req.body;
  if (b.capacity < row.tickets_sold) {
    throw new HttpError(400, `Уже продано ${row.tickets_sold} билетов: вместимость не может быть меньше`);
  }
  await query(
    `UPDATE events SET title = $1, description = $2, category = $3, location = $4, starts_at = $5,
       capacity = $6, image_url = $7, updated_at = NOW()
     WHERE id = $8`,
    [b.title, b.description, b.category, b.location, b.startsAt, b.capacity, b.imageUrl || null, row.id],
  );
  res.json({ event: toEvent(await getEventRow(row.id)) });
});

// DELETE /api/events/:id
router.delete('/:id', requireAuth, requireRole('organizer', 'admin'), async (req, res) => {
  const row = await getEventRow(parseId(req.params.id));
  assertCanManage(req.user, row);
  await query('DELETE FROM events WHERE id = $1', [row.id]);
  res.status(204).end();
});

// GET /api/events/:id/attendees
router.get('/:id/attendees', requireAuth, requireRole('organizer', 'admin'), async (req, res) => {
  const row = await getEventRow(parseId(req.params.id));
  assertCanManage(req.user, row);
  const { rows } = await query(
    `SELECT t.id, t.code, t.status, t.checked_in_at, t.created_at, u.name, u.email
     FROM tickets t JOIN users u ON u.id = t.user_id
     WHERE t.event_id = $1 ORDER BY t.created_at`,
    [row.id],
  );
  res.json({ attendees: rows });
});

// POST /api/events/:id/tickets: register for an event and get the ticket by email.
router.post('/:id/tickets', requireAuth, async (req, res) => {
  const eventId = parseId(req.params.id);
  const ticket = await transaction(async (client) => {
    // Lock the event row so two people cannot take the last seat at once.
    const { rows } = await client.query('SELECT * FROM events WHERE id = $1 FOR UPDATE', [eventId]);
    const event = rows[0];
    if (!event) throw new HttpError(404, 'Мероприятие не найдено');
    if (new Date(event.starts_at) < new Date()) throw new HttpError(400, 'Мероприятие уже прошло');
    const sold = await client.query('SELECT COUNT(*)::int AS n FROM tickets WHERE event_id = $1', [eventId]);
    if (sold.rows[0].n >= event.capacity) throw new HttpError(409, 'Свободных мест нет');
    const inserted = await client.query(
      `INSERT INTO tickets (code, event_id, user_id) VALUES ($1, $2, $3)
       ON CONFLICT (event_id, user_id) DO NOTHING RETURNING *`,
      [crypto.randomUUID(), eventId, req.user.id],
    );
    if (!inserted.rows[0]) throw new HttpError(409, 'Вы уже зарегистрированы на это мероприятие');
    return { ...inserted.rows[0], event };
  });

  // A mail failure must not undo the registration: the ticket is also visible on the site.
  sendTicketEmail(req.user, ticket.event, ticket).catch((err) =>
    console.error('Could not send ticket email:', err.message),
  );

  const { event, ...rest } = ticket;
  res.status(201).json({ ticket: rest });
});

module.exports = router;
module.exports.CATEGORIES = CATEGORIES;

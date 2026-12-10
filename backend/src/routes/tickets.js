const express = require('express');
const { z } = require('zod');
const QRCode = require('qrcode');
const { query } = require('../db');
const { requireAuth, requireRole } = require('../middleware/auth');
const { validate } = require('../middleware/validate');
const { HttpError, parseId } = require('../utils/http');

const router = express.Router();
router.use(requireAuth);

// GET /api/tickets/my: the current user's tickets, each with a QR code.
router.get('/my', async (req, res) => {
  const { rows } = await query(
    `SELECT t.id, t.code, t.status, t.checked_in_at, t.created_at,
            e.id AS event_id, e.title, e.location, e.starts_at, e.category, e.image_url
     FROM tickets t JOIN events e ON e.id = t.event_id
     WHERE t.user_id = $1
     ORDER BY e.starts_at`,
    [req.user.id],
  );
  const tickets = await Promise.all(
    rows.map(async (r) => ({
      id: r.id,
      code: r.code,
      status: r.status,
      checkedInAt: r.checked_in_at,
      createdAt: r.created_at,
      qr: await QRCode.toDataURL(r.code, { width: 220, margin: 1 }),
      event: {
        id: r.event_id,
        title: r.title,
        location: r.location,
        startsAt: r.starts_at,
        category: r.category,
        imageUrl: r.image_url,
      },
    })),
  );
  res.json({ tickets });
});

// DELETE /api/tickets/:id: cancel own registration.
router.delete('/:id', async (req, res) => {
  const { rows } = await query(
    `SELECT t.status, e.starts_at FROM tickets t JOIN events e ON e.id = t.event_id
     WHERE t.id = $1 AND t.user_id = $2`,
    [parseId(req.params.id), req.user.id],
  );
  const ticket = rows[0];
  if (!ticket) throw new HttpError(404, 'Билет не найден');
  if (ticket.status === 'used') throw new HttpError(400, 'Билет уже использован');
  if (new Date(ticket.starts_at) < new Date()) throw new HttpError(400, 'Мероприятие уже прошло');
  await query('DELETE FROM tickets WHERE id = $1', [parseId(req.params.id)]);
  res.status(204).end();
});

// POST /api/tickets/check-in  { code }: the organizer scans a ticket at the entrance.
router.post(
  '/check-in',
  requireRole('organizer', 'admin'),
  validate(z.object({ code: z.string().trim().uuid('Некорректный код билета') })),
  async (req, res) => {
    const { rows } = await query(
      `SELECT t.id, t.status, t.checked_in_at, e.title, e.organizer_id, u.name, u.email
       FROM tickets t JOIN events e ON e.id = t.event_id JOIN users u ON u.id = t.user_id
       WHERE t.code = $1`,
      [req.body.code],
    );
    const t = rows[0];
    if (!t) throw new HttpError(404, 'Билет не найден');
    if (req.user.role !== 'admin' && t.organizer_id !== req.user.id) {
      throw new HttpError(403, 'Это билет на чужое мероприятие');
    }
    if (t.status === 'used') {
      throw new HttpError(409, `Билет уже использован (${new Date(t.checked_in_at).toLocaleString('ru-RU')})`);
    }
    await query(`UPDATE tickets SET status = 'used', checked_in_at = NOW() WHERE id = $1`, [t.id]);
    res.json({ message: 'Вход разрешён', attendee: { name: t.name, email: t.email }, event: t.title });
  },
);

module.exports = router;

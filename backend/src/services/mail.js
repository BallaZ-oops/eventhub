const nodemailer = require('nodemailer');
const QRCode = require('qrcode');
const config = require('../config');

const transporter =
  config.gmailUser && config.gmailAppPassword
    ? nodemailer.createTransport({
        service: 'gmail',
        auth: { user: config.gmailUser, pass: config.gmailAppPassword },
      })
    : null;

if (!transporter) {
  console.log('GMAIL_USER / GMAIL_APP_PASSWORD not set: emails will be printed to the console.');
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function layout(title, body) {
  return `<!DOCTYPE html><html><body style="margin:0;background:#f4f1ea;font-family:Arial,sans-serif;color:#1d1b18">
  <div style="max-width:520px;margin:32px auto;background:#fff;border-radius:12px;padding:32px">
    <div style="font-weight:700;font-size:20px;letter-spacing:.5px;color:#e4572e;margin-bottom:24px">EventHub</div>
    <h1 style="font-size:22px;margin:0 0 16px">${title}</h1>
    ${body}
  </div></body></html>`;
}

const button = (href, label) =>
  `<a href="${href}" style="display:inline-block;background:#e4572e;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:700">${label}</a>`;

async function send({ to, subject, html, text, attachments }) {
  if (!transporter) {
    console.log(`\n[mail] To: ${to}\n[mail] Subject: ${subject}\n[mail] ${text}\n`);
    return;
  }
  await transporter.sendMail({
    from: `"EventHub" <${config.gmailUser}>`,
    to,
    subject,
    html,
    text,
    attachments,
  });
}

function sendVerificationEmail(user, token) {
  const link = `${config.appUrl}/verify/${token}`;
  return send({
    to: user.email,
    subject: 'Подтвердите email на EventHub',
    text: `Ссылка для активации аккаунта: ${link}`,
    html: layout(
      `Привет, ${escapeHtml(user.name)}!`,
      `<p>Чтобы активировать аккаунт, подтвердите адрес почты. Ссылка действует 24 часа.</p>
       <p style="margin:24px 0">${button(link, 'Подтвердить email')}</p>
       <p style="font-size:12px;color:#777">Если вы не регистрировались на EventHub, просто проигнорируйте письмо.</p>`,
    ),
  });
}

async function sendTicketEmail(user, event, ticket) {
  const qr = await QRCode.toBuffer(ticket.code, { width: 320, margin: 1 });
  const when = new Date(event.starts_at).toLocaleString('ru-RU', { dateStyle: 'long', timeStyle: 'short' });
  return send({
    to: user.email,
    subject: `Ваш билет: ${event.title}`,
    text: `Билет на «${event.title}», ${when}, ${event.location}. Код билета: ${ticket.code}`,
    html: layout(
      escapeHtml(event.title),
      `<p><b>Когда:</b> ${escapeHtml(when)}<br><b>Где:</b> ${escapeHtml(event.location)}</p>
       <p>Покажите этот QR-код на входе:</p>
       <p style="text-align:center"><img src="cid:ticket-qr" width="240" height="240" alt="QR"></p>
       <p style="font-size:12px;color:#777;text-align:center">Код билета: ${ticket.code}</p>`,
    ),
    attachments: [{ filename: 'ticket.png', content: qr, cid: 'ticket-qr' }],
  });
}

module.exports = { sendVerificationEmail, sendTicketEmail };

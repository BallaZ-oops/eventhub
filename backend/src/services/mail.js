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
  return `<!DOCTYPE html><html lang="ru"><head><meta charset="utf-8"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;color:#0b1533">
  <div style="max-width:560px;margin:0 auto;padding:32px 16px">
    <div style="background:#090a24;background-image:linear-gradient(135deg,#12143a 0%,#3a1f6e 55%,#e8488a 100%);border-radius:24px 24px 0 0;padding:28px 32px 36px">
      <div style="font-weight:700;font-size:18px;color:#ffffff;letter-spacing:-0.01em">Event<span style="color:#ffc24b">Hub</span></div>
      <div style="font-size:13px;color:rgba(255,255,255,.7);margin-top:4px">Афиша Бишкека</div>
    </div>
    <div style="background:#ffffff;border-radius:0 0 24px 24px;padding:32px;border:1px solid #e2e6ef;border-top:0">
      <h1 style="font-size:24px;line-height:1.25;letter-spacing:-0.02em;margin:0 0 16px;color:#0b1533">${title}</h1>
      <div style="font-size:15px;line-height:1.6;color:#3d4a68">${body}</div>
    </div>
    <p style="font-size:12px;color:#5a6680;text-align:center;margin:20px 0 0">EventHub · письмо отправлено автоматически, отвечать на него не нужно</p>
  </div></body></html>`;
}

const button = (href, label) =>
  `<a href="${href}" style="display:inline-block;background:#5b47ff;color:#ffffff;text-decoration:none;padding:14px 26px;border-radius:12px;font-weight:600;font-size:15px">${label}</a>`;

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
       <p style="font-size:12px;color:#5a6680">Если вы не регистрировались на EventHub, просто проигнорируйте письмо.</p>`,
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
       <p style="font-size:12px;color:#5a6680;text-align:center;font-family:Consolas,monospace">Код билета: ${ticket.code}</p>`,
    ),
    attachments: [{ filename: 'ticket.png', content: qr, cid: 'ticket-qr' }],
  });
}

module.exports = { sendVerificationEmail, sendTicketEmail, send, layout, isConfigured: () => Boolean(transporter) };

// Sends one test email to check the Gmail settings in .env.
// Usage: npm run mail:test [recipient]   (default recipient: GMAIL_USER itself)
// Never prints the app password.
const config = require('../src/config');
const mail = require('../src/services/mail');

async function main() {
  if (!mail.isConfigured()) {
    console.error('GMAIL_USER или GMAIL_APP_PASSWORD не заполнены в backend/.env');
    process.exit(1);
  }
  if (config.gmailAppPassword.length !== 16) {
    console.warn(`Внимание: пароль приложения обычно 16 символов, а здесь ${config.gmailAppPassword.length}.`);
  }
  const to = process.argv[2] || config.gmailUser;
  await mail.send({
    to,
    subject: 'EventHub: проверка почты',
    text: 'Если вы читаете это письмо, отправка через Gmail работает.',
    html: mail.layout(
      'Почта работает',
      '<p>Если вы читаете это письмо, EventHub умеет отправлять ссылки подтверждения и билеты через Gmail.</p>',
    ),
  });
  console.log(`OK: тестовое письмо отправлено на ${to}`);
}

main().catch((err) => {
  const hint =
    err.code === 'EAUTH'
      ? 'Gmail не принял логин. Нужен именно пароль приложения (myaccount.google.com/apppasswords), а не обычный пароль, и включённая двухэтапная проверка.'
      : '';
  console.error(`Ошибка: ${err.code || ''} ${err.response || err.message}`.trim());
  if (hint) console.error(hint);
  process.exit(1);
});

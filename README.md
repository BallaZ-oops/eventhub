# EventHub: афиша мероприятий и электронные билеты

Организаторы публикуют мероприятия, пользователи регистрируются на них и получают на почту билет с QR-кодом, а на входе организатор проверяет билет по коду.

**Стек:** React (Vite), Express.js, PostgreSQL, Docker Compose, AWS EC2.

## Как проект закрывает требования

| № | Требование | Где реализовано |
|---|---|---|
| 1 | JWT + подтверждение Gmail | `backend/src/routes/auth.js`: регистрация, письмо со ссылкой активации (Gmail SMTP, `services/mail.js`), вход выдаёт access-JWT (15 мин) и refresh-JWT (httpOnly cookie, 7 дней). Без подтверждения email войти нельзя. |
| 2 | CRUD | `routes/users.js`: админ создаёт, читает, изменяет и удаляет пользователей; пользователь редактирует и удаляет свой профиль. `routes/events.js`: CRUD мероприятий. `routes/tickets.js`: билеты. |
| 3 | IaaS + Docker | `docker-compose.yml` (db, backend, frontend/nginx), деплой на AWS EC2 (инструкция ниже). |
| 4 | Backend | Express 5, валидация zod, helmet, rate limit, bcrypt. |
| 5 | Frontend | React 19, React Router. |
| 6 | 2FA | `routes/twofa.js`: TOTP (Google Authenticator), QR-код для подключения, при входе после пароля запрашивается 6-значный код. |
| 7 | База данных | PostgreSQL 16, схема в `backend/src/schema.sql` (users, events, tickets). |

## Роли

- **Участник:** смотрит афишу, получает и отменяет билеты, настраивает 2FA.
- **Организатор:** всё то же, плюс создаёт мероприятия, видит список участников и отмечает вход по коду билета. Роль выбирается при регистрации.
- **Администратор:** управляет всеми пользователями и мероприятиями. Первый админ создаётся из `.env`.

## Запуск через Docker (локально или на сервере)

```bash
cp .env.example .env      # заполнить секреты
docker compose up -d --build
```

Сайт откроется на http://localhost. Вход для админа берётся из `ADMIN_EMAIL` / `ADMIN_PASSWORD`.

Если `GMAIL_USER` пустой, письма не отправляются, а печатаются в лог (`docker compose logs backend`). Оттуда можно скопировать ссылку активации.

### Настройка Gmail

1. В аккаунте Google включите двухэтапную аутентификацию.
2. Откройте https://myaccount.google.com/apppasswords и создайте «пароль приложения».
3. В `.env` укажите `GMAIL_USER=ваш@gmail.com` и `GMAIL_APP_PASSWORD=` (16 символов без пробелов).

## Запуск без Docker (разработка)

Нужен Node 20+. Устанавливать PostgreSQL не обязательно: есть встроенная база (`embedded-postgres`, порт 55432).

```bash
cd backend && cp .env.example .env && npm install
npm run db      # терминал 1: база (данные в ~/.eventhub-devdb)
npm run seed    # один раз: таблицы, админ из .env и 6 демо-мероприятий
npm run dev     # терминал 2: API на :4000
cd frontend && npm install && npm run dev   # терминал 3: сайт на http://localhost:5173
```

Если в пути к проекту есть кириллица (например, `Документы`), встроенная база там не запустится. Запускайте её из папки с латинским путём:
`mkdir C:\eventhub-db && cd C:\eventhub-db && npm init -y && npm i embedded-postgres`, скопируйте туда `backend/scripts/dev-db.mjs` и выполните `node dev-db.mjs`.

## Деплой на AWS EC2

Рабочая копия: **https://16-178-175-176.sslip.io** (EC2 t3.micro, Ubuntu 24.04, регион ap-southeast-2).

Схема на сервере: `caddy` (HTTPS, сертификат Let's Encrypt) → `frontend` (nginx со статикой React, проксирует `/api`) → `backend` (Express) → `db` (PostgreSQL). Все четыре сервиса запускаются через Docker Compose.

1. **Сервер:** EC2 → Launch instance, Ubuntu 24.04, `t3.micro` (Free Tier), диск 20 ГБ. В поле **User data** вставить `deploy/user-data.sh`: скрипт добавит swap на 2 ГБ и поставит Docker с Compose.
2. **Security group:** 22 (SSH, только свой IP), 80 и 443 для всех.
3. **Код и настройки:**
   ```bash
   scp -i key.pem eventhub.tar.gz ubuntu@<IP>:/opt/eventhub/   # или git clone
   cd /opt/eventhub && cp .env.example .env && nano .env
   ```
   В `.env` для HTTPS: `SITE_DOMAIN=<IP через дефисы>.sslip.io`, `SITE_IP=<IP>`, `APP_URL=https://<SITE_DOMAIN>`, `COOKIE_SECURE=true`, `HTTP_PORT=127.0.0.1:8080`. Плюс свои секреты и Gmail.
4. **Запуск и демо-данные:**
   ```bash
   docker compose -f docker-compose.yml -f deploy/docker-compose.https.yml up -d --build
   docker compose exec backend node scripts/seed-demo.js
   ```

Домен `sslip.io` бесплатный и сам указывает на IP из своего имени, поэтому свой домен не нужен. Без HTTPS достаточно `docker compose up -d --build`, и сайт откроется на `http://<IP>`.

## API

| Метод | Путь | Доступ | Описание |
|---|---|---|---|
| POST | `/api/auth/register` | все | регистрация и письмо активации |
| POST | `/api/auth/verify` | все | подтверждение email по токену |
| POST | `/api/auth/resend-verification` | все | отправить письмо повторно |
| POST | `/api/auth/login` | все | вход; при включённой 2FA возвращает `tempToken` |
| POST | `/api/auth/login/2fa` | все | второй шаг входа: код из приложения |
| POST | `/api/auth/refresh` | cookie | новый access-токен |
| POST | `/api/auth/logout` | cookie | выход, отзыв refresh-токенов |
| GET | `/api/auth/me` | вход | текущий пользователь |
| POST | `/api/2fa/setup` · `/enable` · `/disable` | вход | управление 2FA |
| PATCH / DELETE | `/api/users/me` | вход | свой профиль |
| GET / POST | `/api/users` | админ | список и создание пользователей |
| GET / PUT / DELETE | `/api/users/:id` | админ | один пользователь |
| GET | `/api/events` | все | афиша (`?q=&category=&past=`) |
| GET | `/api/events/:id` | все | мероприятие |
| GET | `/api/events/mine` | организатор | свои мероприятия |
| POST / PUT / DELETE | `/api/events[/:id]` | организатор (своё) или админ | CRUD мероприятий |
| GET | `/api/events/:id/attendees` | организатор или админ | участники |
| POST | `/api/events/:id/tickets` | вход | получить билет (QR на почту) |
| GET | `/api/tickets/my` | вход | мои билеты с QR |
| DELETE | `/api/tickets/:id` | вход | отменить регистрацию |
| POST | `/api/tickets/check-in` | организатор или админ | отметить вход по коду |

## Безопасность

- Пароли хранятся как bcrypt-хеши (12 раундов).
- В базе лежит только SHA-256 хеш токена из ссылки активации; ссылка одноразовая и действует 24 часа.
- Access-токен хранится в памяти браузера, refresh-токен в httpOnly и SameSite=strict cookie. При выходе, смене роли или смене пароля сессии отзываются (`token_version`).
- На вход, регистрацию и 2FA стоит ограничение: 30 запросов за 15 минут с одного IP.
- Все входные данные проверяются схемами zod, SQL-запросы параметризованы.

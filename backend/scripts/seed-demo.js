// Fills the database with demo events (owned by the first admin): `npm run seed`.
// Safe to re-run: events are matched by title; missing ones are added, photos refreshed.
// Photos: Unsplash (https://unsplash.com/license), hotlinked from images.unsplash.com.
require('dotenv').config();
const { pool, query, initDatabase } = require('../src/db');

const day = (n, hour, minute = 0) => {
  const d = new Date(Date.now() + n * 86400e3);
  d.setHours(hour, minute, 0, 0);
  return d;
};
const photo = (id) => `https://images.unsplash.com/photo-${id}?w=1600&q=80&auto=format&fit=crop`;

// [title, category, location, startsAt, capacity, photo id, description]
const EVENTS = [
  ['Джазовый вечер на крыше', 'concert', 'Бишкек, ЦУМ, 8 этаж', day(1, 20), 120, '1415201364774-f6f0bb35f28f',
    'Живой джаз на открытой террасе с видом на горы Ала-Тоо. Квартет играет стандарты и авторские пьесы, глинтвейн и пледы на месте.'],
  ['JS Meetup: React 19 в продакшене', 'meetup', 'Коворкинг «Орбита», ул. Киевская 77', day(2, 19), 60, '1504384764586-bb4cdc1707b0',
    'Три доклада от разработчиков бишкекских продуктовых команд: серверные компоненты, миграция на React 19 и опыт с Vite. После докладов нетворкинг.'],
  ['Утренний забег 10 км', 'sport', 'Парк Ататюрка, главный вход', day(3, 7), 300, '1552674605-db6ffd4facb5',
    'Дружеский забег по аллеям парка: дистанции 5 и 10 км, разминка с тренером, вода и фрукты на финише. Подходит для новичков.'],
  ['Гончарная мастерская для новичков', 'workshop', 'Студия «Глина», 7 мкр.', day(4, 15), 12, '1607556671927-78a6605e290b',
    'Три часа за гончарным кругом: центровка глины, первая чаша и роспись. Все материалы и обжиг включены, изделие можно забрать через неделю.'],
  ['Неоновая вечеринка', 'party', 'Клуб «Арт-Хаус», пр. Чуй 150', day(5, 22), 200, '1514525253161-7a46d19cd819',
    'Ночь электронной музыки: три диджея, световое шоу и неоновый дресс-код. Вход 18+.'],
  ['Открытая лекция о космосе', 'other', 'Библиотека им. Чингиза Айтматова', day(6, 18), 80, '1557472358-30dfd470c24b',
    'Астрофизик рассказывает, как увидеть Млечный Путь в горах Кыргызстана и что сейчас происходит в изучении экзопланет.'],
  ['Труба и оркестр: вечер классики', 'concert', 'Филармония им. Т. Сатылганова', day(8, 19), 400, '1511192336575-5a79af67a629',
    'Национальный симфонический оркестр и солист-трубач исполняют Гайдна, Гершвина и музыку кыргызских композиторов.'],
  ['Product Night: как запускать продукты', 'meetup', 'Tech Hub, ул. Исанова 42', day(9, 19, 30), 80, '1556761175-5973dc0f32e7',
    'Продакт-менеджеры рассказывают о запусках в Центральной Азии: исследования, метрики и ошибки, которые стоили дорого.'],
  ['Вечерний забег по Эркиндик', 'sport', 'Бульвар Эркиндик', day(10, 19), 150, '1571008887538-b36bb32f4571',
    'Лёгкая пробежка 5 км по бульвару в спокойном темпе. После забега растяжка и чай.'],
  ['Керамика: роспись глазурью', 'workshop', 'Студия «Глина», 7 мкр.', day(11, 16), 10, '1595351298020-038700609878',
    'Продолжение для тех, кто уже работал с глиной: техники росписи, подглазурные краски и подготовка к обжигу.'],
  ['Концерт под открытым небом', 'party', 'Площадь Ала-Тоо', day(13, 20), 500, '1516450360452-9312f5e86fc7',
    'Городской концерт местных групп на главной площади: инди, рок и электроника. Вход свободный по регистрации.'],
  ['Ночь планет: наблюдения в телескоп', 'other', 'Обсерватория КНУ', day(14, 21), 40, '1506272517965-ec6133efee7a',
    'Наблюдение Юпитера и Сатурна в телескопы обсерватории с комментариями астрономов. Тёплая одежда обязательна.'],
];

(async () => {
  await initDatabase();
  const admin = await query(`SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1`);
  if (!admin.rows[0]) throw new Error('No admin user: set ADMIN_EMAIL and ADMIN_PASSWORD in .env');
  let added = 0;
  let updated = 0;
  for (const [title, category, location, startsAt, capacity, photoId, description] of EVENTS) {
    const existing = await query('SELECT id FROM events WHERE title = $1', [title]);
    if (existing.rows[0]) {
      await query('UPDATE events SET image_url = $1, description = $2, location = $3 WHERE id = $4', [
        photo(photoId),
        description,
        location,
        existing.rows[0].id,
      ]);
      updated++;
    } else {
      await query(
        `INSERT INTO events (title, description, category, location, starts_at, capacity, image_url, organizer_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [title, description, category, location, startsAt, capacity, photo(photoId), admin.rows[0].id],
      );
      added++;
    }
  }
  console.log(`Demo events: ${added} added, ${updated} updated.`);
  await pool.end();
})().catch((err) => {
  console.error(err);
  process.exit(1);
});

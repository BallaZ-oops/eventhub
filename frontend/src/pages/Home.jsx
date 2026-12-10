import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { ArrowRight, CalendarCheck, MapPin, QrCode, Search, Ticket, Users } from 'lucide-react'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { Alert, CardSkeleton, Cover, CategoryBadge, Dusk, EventCard, TicketCard } from '../components.jsx'
import {
  CATEGORIES,
  CATEGORY_ICONS,
  catColor,
  dayKey,
  formatDateTime,
  plural,
  relativeDay,
} from '../utils.js'

function next14Days() {
  const days = []
  const d = new Date()
  d.setHours(12, 0, 0, 0)
  for (let i = 0; i < 14; i++) {
    days.push(new Date(d))
    d.setDate(d.getDate() + 1)
  }
  return days
}

function CalendarStrip({ events, value, onChange }) {
  const days = useMemo(next14Days, [])
  const byDay = useMemo(() => {
    const map = {}
    for (const e of events) (map[dayKey(e.startsAt)] ??= []).push(e)
    return map
  }, [events])

  return (
    <div className="calendar container" role="group" aria-label="Выбор дня">
      <div className="calendar-days">
        <button className={`calendar-day calendar-all ${value ? '' : 'active'}`} onClick={() => onChange(null)}>
          Все дни
        </button>
        {days.map((d) => {
          const key = dayKey(d)
          const list = byDay[key] || []
          const weekend = d.getDay() === 0 || d.getDay() === 6
          return (
            <button
              key={key}
              className={`calendar-day ${value === key ? 'active' : ''} ${weekend ? 'weekend' : ''}`}
              disabled={list.length === 0}
              onClick={() => onChange(value === key ? null : key)}
              aria-pressed={value === key}
              aria-label={`${d.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' })}: ${list.length} ${plural(list.length, 'событие', 'события', 'событий')}`}
            >
              <small>{d.toLocaleDateString('ru-RU', { weekday: 'short' })}</small>
              <b>{d.getDate()}</b>
              <span className="dots">
                {list.slice(0, 3).map((e) => (
                  <i key={e.id} style={{ background: catColor(e.category) }} />
                ))}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

function Featured({ event }) {
  return (
    <Link
      to={`/events/${event.id}`}
      viewTransition
      className="featured reveal"
      style={{ '--cat': catColor(event.category) }}
    >
      <div className="featured-text">
        <h2>{event.title}</h2>
        <p>{event.description}</p>
        <div className="featured-facts">
          <span>
            <CalendarCheck size={18} />
            {formatDateTime(event.startsAt)} · {relativeDay(event.startsAt)}
          </span>
          <span>
            <MapPin size={18} />
            {event.location}
          </span>
          <span>
            <Users size={18} />
            {event.seatsLeft} свободно из {event.capacity}
          </span>
        </div>
        <span className="btn btn-light" style={{ justifySelf: 'start', marginTop: 8 }}>
          Получить билет
          <ArrowRight size={18} />
        </span>
      </div>
      <Cover event={event} transitionName={`cover-${event.id}`}>
        <CategoryBadge category={event.category} />
      </Cover>
    </Link>
  )
}

export default function Home() {
  const { user } = useAuth()
  const [upcoming, setUpcoming] = useState([])
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [past, setPast] = useState(false)
  const [day, setDay] = useState(null)

  // Unfiltered upcoming list: hero ticket, calendar dots, numbers.
  useEffect(() => {
    api('/events')
      .then((d) => setUpcoming(d.events))
      .catch(() => {})
  }, [])

  useEffect(() => {
    const params = new URLSearchParams({ q, category, past: String(past) })
    const timer = setTimeout(() => {
      api(`/events?${params}`)
        .then((d) => {
          setEvents(d.events)
          setError('')
        })
        .catch((e) => setError(e.message))
    }, 200)
    return () => clearTimeout(timer)
  }, [q, category, past])

  const shown = useMemo(
    () => (events && day && !past ? events.filter((e) => dayKey(e.startsAt) === day) : events),
    [events, day, past],
  )
  const next = upcoming[0]
  const ticketsIssued = upcoming.reduce((s, e) => s + e.ticketsSold, 0)
  const filtered = Boolean(q || category || day || past)
  // The biggest upcoming event gets the wide card; the nearest one is already the hero ticket.
  const featured =
    !filtered && shown?.length > 3 ? shown.reduce((a, b) => (b.capacity > a.capacity ? b : a)) : null
  const gridEvents = featured ? shown.filter((e) => e !== featured) : shown
  const isOrganizer = user && ['organizer', 'admin'].includes(user.role)

  return (
    <>
      <section className="hero">
        <Dusk />
        <div className="container hero-grid">
          <div>
            <h1>
              Город звучит.
              <br />
              Выбирай, куда пойти.
            </h1>
            <p className="hero-text">
              Концерты, митапы, забеги и мастер-классы Бишкека. Регистрация в один клик, билет с QR-кодом сразу на
              почту.
            </p>
            <form
              className="hero-search"
              role="search"
              onSubmit={(e) => {
                e.preventDefault()
                document.getElementById('listing')?.scrollIntoView()
              }}
            >
              <Search size={20} aria-hidden="true" />
              <input
                type="search"
                placeholder="Джаз, React, забег, Филармония…"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                aria-label="Поиск мероприятий"
              />
              <button className="btn btn-light">Найти</button>
            </form>
            <div className="hero-facts">
              <span>
                <CalendarCheck size={18} />
                <b className="tnum">{upcoming.length}</b>
                {plural(upcoming.length, 'событие', 'события', 'событий')} впереди
              </span>
              {ticketsIssued > 0 ? (
                <span>
                  <Ticket size={18} />
                  <b className="tnum">{ticketsIssued}</b>
                  {plural(ticketsIssued, 'билет', 'билета', 'билетов')} уже выдано
                </span>
              ) : (
                <span>
                  <Ticket size={18} />
                  вход на всё <b>бесплатный</b>
                </span>
              )}
              <span>
                <QrCode size={18} />
                вход по QR-коду
              </span>
            </div>
          </div>
          {next && (
            <div className="hero-ticket-wrap">
              <Link to={`/events/${next.id}`} viewTransition style={{ textDecoration: 'none', width: '100%', display: 'grid', justifyItems: 'center' }}>
                <TicketCard
                  event={next}
                  status={<span className="badge badge-ok">Вход {relativeDay(next.startsAt)}</span>}
                />
              </Link>
              <span className="hero-ticket-caption">Так выглядит ваш билет. Наведите курсор</span>
            </div>
          )}
        </div>
      </section>

      <CalendarStrip events={upcoming} value={day} onChange={(d) => {
        setDay(d)
        setPast(false)
      }} />

      <div className="container" id="listing" style={{ scrollMarginTop: 90 }}>
        <div className="toolbar">
          <div className="chips" role="group" aria-label="Категория">
            <button className={`chip ${category === '' ? 'active' : ''}`} onClick={() => setCategory('')}>
              Все
            </button>
            {Object.entries(CATEGORIES).map(([key, label]) => {
              const Icon = CATEGORY_ICONS[key]
              return (
                <button
                  key={key}
                  className={`chip ${category === key ? 'active' : ''}`}
                  style={{ '--cat': catColor(key) }}
                  onClick={() => setCategory(category === key ? '' : key)}
                >
                  <Icon size={16} />
                  {label}
                </button>
              )
            })}
          </div>
          <div className="segmented" role="group" aria-label="Период">
            <button className={!past ? 'active' : ''} onClick={() => setPast(false)}>
              Скоро
            </button>
            <button
              className={past ? 'active' : ''}
              onClick={() => {
                setPast(true)
                setDay(null)
              }}
            >
              Прошедшие
            </button>
          </div>
        </div>

        <Alert>{error}</Alert>

        {featured && <Featured event={featured} />}

        {featured && (
          <div className="section-head">
            <h2 className="section-title">Все события</h2>
            <span className="muted">
              {shown.length} {plural(shown.length, 'событие', 'события', 'событий')} в ближайшие две недели
            </span>
          </div>
        )}

        {events === null && !error && (
          <div className="grid">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <CardSkeleton key={i} />
            ))}
          </div>
        )}

        {shown?.length === 0 && (
          <div className="empty">
            <div className="empty-icon">
              <Search size={28} />
            </div>
            <h3>Ничего не нашлось</h3>
            <p className="muted">Попробуйте другой запрос, категорию или день.</p>
            <button
              className="btn btn-ghost"
              onClick={() => {
                setQ('')
                setCategory('')
                setDay(null)
                setPast(false)
              }}
            >
              Сбросить фильтры
            </button>
          </div>
        )}

        {gridEvents?.length > 0 && (
          <div className="grid">
            {gridEvents.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        )}

        <section className="featured reveal" style={{ marginTop: 96, gridTemplateColumns: '1fr', minHeight: 0 }}>
          <Dusk />
          <div className="featured-text" style={{ position: 'relative', textAlign: 'center', justifyItems: 'center', padding: '72px 32px' }}>
            <h2>Проводите мероприятия?</h2>
            <p style={{ maxWidth: '52ch' }}>
              Опубликуйте событие за пару минут, следите за регистрациями и пропускайте гостей по QR-коду прямо с
              телефона.
            </p>
            <Link to={isOrganizer ? '/events/new' : '/register'} className="btn btn-light btn-lg" style={{ marginTop: 8 }}>
              {isOrganizer ? 'Создать мероприятие' : 'Стать организатором'}
              <ArrowRight size={18} />
            </Link>
          </div>
        </section>
      </div>
    </>
  )
}

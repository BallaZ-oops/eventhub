import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import {
  ArrowLeft,
  CalendarPlus,
  CheckCircle2,
  Clock,
  Link2,
  MapPin,
  Navigation,
  Pencil,
  Trash2,
  UserRound,
  Users,
} from 'lucide-react'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { Alert, CategoryBadge, Cover, EventCard } from '../components.jsx'
import {
  catColor,
  dayOf,
  downloadIcs,
  formatDate,
  formatTime,
  monthOf,
  plural,
  relativeDay,
  weekdayOf,
} from '../utils.js'

function Attendees({ list }) {
  if (list.length === 0) return <p className="muted">Пока никто не зарегистрировался.</p>
  return (
    <div className="table-wrap">
      <table className="table table-cards">
        <thead>
          <tr>
            <th>Участник</th>
            <th>Email</th>
            <th>Регистрация</th>
            <th>Статус</th>
          </tr>
        </thead>
        <tbody>
          {list.map((a) => (
            <tr key={a.id}>
              <td>
                <span className="person">
                  <span className="avatar">{a.name[0]?.toUpperCase()}</span>
                  {a.name}
                </span>
              </td>
              <td className="full muted">{a.email}</td>
              <td>{new Date(a.created_at).toLocaleString('ru-RU')}</td>
              <td>
                {a.status === 'used' ? (
                  <span className="badge badge-ok">
                    <CheckCircle2 size={13} />
                    Прошёл
                  </span>
                ) : (
                  <span className="badge">Ожидается</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default function EventPage() {
  const { id } = useParams()
  const { user, ready } = useAuth()
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [attendees, setAttendees] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [related, setRelated] = useState([])

  const load = useCallback(() => {
    return api(`/events/${id}`)
      .then(setData)
      .catch((e) => setError(e.message))
  }, [id])

  // Wait for the session so the response says whether this user already has a ticket.
  useEffect(() => {
    if (ready) load()
  }, [ready, load])

  const event = data?.event

  // More of the same kind: real upcoming events from this category.
  useEffect(() => {
    if (!event) return
    api(`/events?category=${event.category}`)
      .then((d) => setRelated(d.events.filter((e) => e.id !== event.id).slice(0, 3)))
      .catch(() => setRelated([]))
  }, [event?.id, event?.category])
  const canManage = user && event && (user.role === 'admin' || user.id === event.organizerId)

  useEffect(() => {
    if (!canManage) return
    api(`/events/${id}/attendees`)
      .then((d) => setAttendees(d.attendees))
      .catch(() => {})
  }, [canManage, id, data])

  async function register() {
    if (!user) return navigate('/login', { state: { from: `/events/${id}` } })
    setBusy(true)
    setError('')
    try {
      await api(`/events/${id}/tickets`, { method: 'POST' })
      setNotice('Готово! Билет с QR-кодом отправлен на вашу почту.')
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function cancel() {
    if (!window.confirm('Отменить регистрацию?')) return
    setBusy(true)
    try {
      await api(`/tickets/${data.myTicket.id}`, { method: 'DELETE' })
      setNotice('Регистрация отменена.')
      await load()
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  async function remove() {
    if (!window.confirm('Удалить мероприятие? Все билеты на него тоже будут удалены.')) return
    try {
      await api(`/events/${id}`, { method: 'DELETE' })
      navigate('/organizer')
    } catch (e) {
      setError(e.message)
    }
  }

  async function copyLink() {
    await navigator.clipboard?.writeText(window.location.href).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  if (!event) {
    return (
      <>
        <div className="event-hero">
          <div className="skeleton" style={{ position: 'absolute', inset: 0, borderRadius: 0, opacity: 0.15 }} />
        </div>
        <div className="container page">{error ? <Alert>{error}</Alert> : <div className="loader" />}</div>
      </>
    )
  }

  const isPast = new Date(event.startsAt) < new Date()
  const pct = Math.min((event.ticketsSold / event.capacity) * 100, 100)

  return (
    <div style={{ '--cat': catColor(event.category) }}>
      <section className="event-hero">
        <Cover event={event} transitionName={`cover-${event.id}`}>
          <CategoryBadge category={event.category} />
        </Cover>
        <div className="container">
          <Link to="/" className="back" viewTransition>
            <ArrowLeft size={18} />
            Афиша
          </Link>
        </div>
        <div className="event-hero-inner">
          <div className="container">
            <h1>{event.title}</h1>
          </div>
        </div>
      </section>

      <div className="container event-layout">
        <div className="event-main">
          <dl className="facts-grid">
            <div className="fact">
              <span className="fact-icon">
                <Clock size={20} />
              </span>
              <div>
                <dt>Когда</dt>
                <dd>
                  {formatDate(event.startsAt)}, {formatTime(event.startsAt)}
                </dd>
              </div>
            </div>
            <div className="fact">
              <span className="fact-icon">
                <MapPin size={20} />
              </span>
              <div>
                <dt>Где</dt>
                <dd>
                  {event.location}
                  <br />
                  <a
                    className="map-link"
                    href={`https://2gis.kg/bishkek/search/${encodeURIComponent(event.location)}`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <Navigation size={13} />
                    Открыть на карте
                  </a>
                </dd>
              </div>
            </div>
            <div className="fact">
              <span className="fact-icon">
                <UserRound size={20} />
              </span>
              <div>
                <dt>Организатор</dt>
                <dd>{event.organizerName}</dd>
              </div>
            </div>
            <div className="fact">
              <span className="fact-icon">
                <Users size={20} />
              </span>
              <div>
                <dt>Участники</dt>
                <dd className="tnum">
                  {event.ticketsSold > 0
                    ? `${event.ticketsSold} ${plural(event.ticketsSold, 'идёт', 'идут', 'идут')} · `
                    : 'Будьте первым · '}
                  {event.seatsLeft} {plural(event.seatsLeft, 'место свободно', 'места свободно', 'мест свободно')}
                </dd>
              </div>
            </div>
          </dl>

          <section className="panel">
            <h2 className="panel-title" style={{ marginBottom: 16 }}>
              О мероприятии
            </h2>
            <p className="description">{event.description || 'Организатор пока не добавил описание.'}</p>
          </section>

          <section className="panel">
            <h2 className="panel-title" style={{ marginBottom: 16 }}>
              Как проходит вход
            </h2>
            <ol className="howto">
              <li>
                <b>Получите билет</b>
                <span>Один клик, если вы вошли в аккаунт. Это бесплатно.</span>
              </li>
              <li>
                <b>QR-код придёт на почту</b>
                <span>Билет также хранится в разделе «Мои билеты».</span>
              </li>
              <li>
                <b>Покажите QR на входе</b>
                <span>Организатор отсканирует код, и билет будет отмечен.</span>
              </li>
            </ol>
          </section>

          {canManage && attendees && (
            <section>
              <div className="panel-head" style={{ marginBottom: 16 }}>
                <h2 className="section-title">Участники</h2>
                <span className="badge badge-violet tnum">
                  {attendees.length} / {event.capacity}
                </span>
              </div>
              <Attendees list={attendees} />
            </section>
          )}
        </div>

        <aside className="ticket-panel" aria-label="Билет">
          <div className="ticket-panel-photo">
            {event.imageUrl && <img src={event.imageUrl} alt="" />}
          </div>
          <div className="ticket-panel-date">
            <div className="big-date">
              <b>{dayOf(event.startsAt)}</b>
              <small>{monthOf(event.startsAt)}</small>
            </div>
            <div>
              <b style={{ textTransform: 'capitalize' }}>
                {weekdayOf(event.startsAt)}, {formatTime(event.startsAt)}
              </b>
              <p className="muted small">{isPast ? 'Мероприятие прошло' : `Начало ${relativeDay(event.startsAt)}`}</p>
            </div>
          </div>

          <div className="stack" style={{ gap: 8 }}>
            <div className="seats-line tnum">
              <span>Заполнено {Math.round(pct)}%</span>
              <span>
                {event.seatsLeft} из {event.capacity} свободно
              </span>
            </div>
            <div className="meter">
              <span style={{ width: `${Math.max(pct, 2)}%` }} />
            </div>
          </div>

          <div className="perforation" aria-hidden="true" />

          <div className="price">
            <span className="muted">Стоимость</span>
            <b>Бесплатно</b>
          </div>

          <Alert type="success">{notice}</Alert>
          <Alert>{error}</Alert>

          {data.myTicket ? (
            <div className="stack">
              <div className="ok-line">
                <CheckCircle2 size={20} />
                Вы зарегистрированы
              </div>
              <Link to="/tickets" className="btn btn-primary btn-lg btn-block" viewTransition>
                Открыть билет
              </Link>
              {data.myTicket.status === 'active' && !isPast && (
                <button className="btn btn-ghost btn-block" onClick={cancel} disabled={busy}>
                  Отменить регистрацию
                </button>
              )}
            </div>
          ) : (
            <button
              className="btn btn-primary btn-lg btn-block"
              onClick={register}
              disabled={busy || isPast || event.seatsLeft === 0}
            >
              {isPast ? 'Мероприятие прошло' : event.seatsLeft === 0 ? 'Мест нет' : busy ? 'Оформляем…' : 'Получить билет'}
            </button>
          )}

          <div className="panel-actions">
            <button className="btn btn-ghost btn-sm" onClick={() => downloadIcs(event)}>
              <CalendarPlus size={16} />В календарь
            </button>
            <button className="btn btn-ghost btn-sm" onClick={copyLink}>
              <Link2 size={16} />
              {copied ? 'Скопировано' : 'Поделиться'}
            </button>
          </div>

          {canManage && (
            <div className="manage">
              <Link to={`/events/${id}/edit`} className="btn btn-ghost btn-sm">
                <Pencil size={15} />
                Изменить
              </Link>
              <button className="btn btn-danger btn-sm" onClick={remove}>
                <Trash2 size={15} />
                Удалить
              </button>
            </div>
          )}
        </aside>
      </div>

      {related.length > 0 && (
        <section className="container related" style={{ paddingBottom: 96 }}>
          <div className="section-head" style={{ marginTop: 0 }}>
            <h2 className="section-title">Похожие события</h2>
            <Link to="/" className="small" viewTransition>
              Вся афиша
            </Link>
          </div>
          <div className="grid">
            {related.map((e) => (
              <EventCard key={e.id} event={e} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

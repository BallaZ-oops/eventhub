import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { CalendarPlus, CheckCircle2, ExternalLink, Ticket, X } from 'lucide-react'
import { api } from '../api.js'
import { Alert, PageBand, TicketCard } from '../components.jsx'
import { downloadIcs, plural, relativeDay } from '../utils.js'

const isPast = (t) => new Date(t.event.startsAt) < new Date()

function statusOf(t) {
  if (t.status === 'used')
    return (
      <span className="badge badge-ok">
        <CheckCircle2 size={13} />
        Использован
      </span>
    )
  if (isPast(t)) return <span className="badge">Прошёл</span>
  return <span className="badge badge-violet">Активен · {relativeDay(t.event.startsAt)}</span>
}

function TicketItem({ t, onCancel }) {
  const live = t.status === 'active' && !isPast(t)
  return (
    <div className={live ? '' : 'ticket-dim'}>
      <TicketCard event={t.event} code={t.code} qr={t.qr} status={statusOf(t)}>
        <span className="ticket-stub-actions">
          <Link
            to={`/events/${t.event.id}`}
            className="icon-btn"
            title="Страница мероприятия"
            aria-label="Страница мероприятия"
            viewTransition
          >
            <ExternalLink size={16} />
          </Link>
          {live && (
            <>
              <button
                className="icon-btn"
                title="Добавить в календарь"
                aria-label="Добавить в календарь"
                onClick={() => downloadIcs(t.event)}
              >
                <CalendarPlus size={16} />
              </button>
              <button
                className="icon-btn"
                title="Отменить регистрацию"
                aria-label="Отменить регистрацию"
                onClick={() => onCancel(t.id)}
              >
                <X size={16} />
              </button>
            </>
          )}
        </span>
      </TicketCard>
    </div>
  )
}

export default function MyTickets() {
  const [tickets, setTickets] = useState(null)
  const [error, setError] = useState('')

  const load = () =>
    api('/tickets/my')
      .then((d) => setTickets(d.tickets))
      .catch((e) => setError(e.message))

  useEffect(() => {
    load()
  }, [])

  async function cancel(id) {
    if (!window.confirm('Отменить регистрацию?')) return
    try {
      await api(`/tickets/${id}`, { method: 'DELETE' })
      load()
    } catch (e) {
      setError(e.message)
    }
  }

  const active = tickets?.filter((t) => t.status === 'active' && !isPast(t)) ?? []
  const archive = tickets?.filter((t) => !active.includes(t)) ?? []

  return (
    <>
      <PageBand
        title="Мои билеты"
        sub={
          tickets &&
          (active.length > 0
            ? `${active.length} ${plural(active.length, 'активный билет', 'активных билета', 'активных билетов')}. Покажите QR-код на входе: экран можно не распечатывать.`
            : 'Активных билетов пока нет.')
        }
        action={
          <Link to="/" className="btn btn-light">
            Найти мероприятие
          </Link>
        }
      />

      <div className="container lift stack-lg">
        <Alert>{error}</Alert>

        {tickets === null && !error && (
          <div className="tickets">
            {[0, 1].map((i) => (
              <div key={i} className="skeleton" style={{ height: 440, borderRadius: 26 }} />
            ))}
          </div>
        )}

        {tickets && active.length === 0 && (
          <div className="panel empty">
            <div className="empty-icon">
              <Ticket size={28} />
            </div>
            <h3>{archive.length ? 'Активных билетов нет' : 'Здесь появятся ваши билеты'}</h3>
            <p className="muted">Выберите мероприятие на афише и нажмите «Получить билет».</p>
            <Link to="/" className="btn btn-primary">
              Открыть афишу
            </Link>
          </div>
        )}

        {active.length > 0 && (
          <div className="tickets">
            {active.map((t) => (
              <TicketItem key={t.id} t={t} onCancel={cancel} />
            ))}
          </div>
        )}

        {archive.length > 0 && (
          <section className="stack">
            <h2 className="section-title">Прошедшие и использованные</h2>
            <div className="tickets">
              {archive.map((t) => (
                <TicketItem key={t.id} t={t} onCancel={cancel} />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}

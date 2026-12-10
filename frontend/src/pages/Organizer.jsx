import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { CalendarDays, CheckCircle2, Plus, ScanLine, Ticket, TrendingUp, XCircle } from 'lucide-react'
import { api } from '../api.js'
import { Alert, Cover, PageBand } from '../components.jsx'
import { CATEGORIES, catColor, formatDateTime } from '../utils.js'

function CheckIn() {
  const [code, setCode] = useState('')
  const [result, setResult] = useState(null)
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const data = await api('/tickets/check-in', { method: 'POST', body: { code: code.trim() } })
      setResult({ ok: true, title: `${data.message}: ${data.attendee.name}`, sub: data.event })
      setCode('')
    } catch (e) {
      setResult({ ok: false, title: 'Вход не разрешён', sub: e.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <div className="panel-head">
        <h2 className="panel-title">
          <span className="panel-icon">
            <ScanLine size={20} />
          </span>
          Проверка билетов на входе
        </h2>
      </div>
      <p className="muted small">Вставьте код с билета (он под QR-кодом) или результат сканирования QR камерой телефона.</p>
      <div className="inline-form">
        <input
          className="input mono"
          placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
          aria-label="Код билета"
          required
          value={code}
          onChange={(e) => setCode(e.target.value)}
        />
        <button className="btn btn-primary btn-lg" disabled={busy}>
          Проверить
        </button>
      </div>
      {result && (
        <div className={`checkin-result ${result.ok ? 'ok' : 'bad'}`} role="status">
          <span className={`result-icon ${result.ok ? 'ok' : 'bad'}`}>
            {result.ok ? <CheckCircle2 size={28} /> : <XCircle size={28} />}
          </span>
          <div>
            <b>{result.title}</b>
            <p className="small">{result.sub}</p>
          </div>
        </div>
      )}
    </form>
  )
}

export default function Organizer() {
  const [events, setEvents] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/events/mine')
      .then((d) => setEvents(d.events))
      .catch((e) => setError(e.message))
  }, [])

  const now = new Date()
  const upcoming = events?.filter((e) => new Date(e.startsAt) >= now).length ?? 0
  const sold = events?.reduce((s, e) => s + e.ticketsSold, 0) ?? 0
  const capacity = events?.reduce((s, e) => s + e.capacity, 0) ?? 0

  return (
    <>
      <PageBand
        title="Кабинет организатора"
        sub="Ваши мероприятия, регистрации и проверка билетов на входе."
        action={
          <Link to="/events/new" className="btn btn-light btn-lg">
            <Plus size={18} />
            Создать мероприятие
          </Link>
        }
      />

      <div className="container lift stack-lg">
        <dl className="stats">
          <div className="stat">
            <dt>
              <CalendarDays size={16} />
              Мероприятий
            </dt>
            <dd>{events?.length ?? '—'}</dd>
          </div>
          <div className="stat">
            <dt>
              <TrendingUp size={16} />
              Предстоит
            </dt>
            <dd>{events ? upcoming : '—'}</dd>
          </div>
          <div className="stat">
            <dt>
              <Ticket size={16} />
              Билетов выдано
            </dt>
            <dd>{events ? sold : '—'}</dd>
          </div>
          <div className="stat">
            <dt>
              <CheckCircle2 size={16} />
              Заполненность
            </dt>
            <dd>{capacity ? `${Math.round((sold / capacity) * 100)}%` : '—'}</dd>
          </div>
        </dl>

        <CheckIn />

        <section>
          <h2 className="section-title" style={{ marginBottom: 16 }}>
            Мои мероприятия
          </h2>
          <Alert>{error}</Alert>
          {events === null && !error && <div className="skeleton" style={{ height: 240 }} />}
          {events?.length === 0 && (
            <div className="empty">
              <div className="empty-icon">
                <CalendarDays size={28} />
              </div>
              <h3>Вы ещё ничего не создали</h3>
              <Link to="/events/new" className="btn btn-primary">
                Создать первое мероприятие
              </Link>
            </div>
          )}
          {events?.length > 0 && (
            <div className="table-wrap">
              <table className="table table-cards">
                <thead>
                  <tr>
                    <th>Мероприятие</th>
                    <th>Дата</th>
                    <th>Регистрации</th>
                    <th aria-label="Действия" />
                  </tr>
                </thead>
                <tbody>
                  {events.map((e) => {
                    const pct = Math.min((e.ticketsSold / e.capacity) * 100, 100)
                    return (
                      <tr key={e.id} style={{ '--cat': catColor(e.category) }}>
                        <td>
                          <span className="person">
                            <Cover event={e} className="thumb" />
                            <span>
                              <Link to={`/events/${e.id}`} style={{ fontWeight: 700, color: 'var(--ink)' }}>
                                {e.title}
                              </Link>
                              <span className="muted small" style={{ display: 'block' }}>
                                {CATEGORIES[e.category]}
                              </span>
                            </span>
                          </span>
                        </td>
                        <td className="nowrap full">{formatDateTime(e.startsAt)}</td>
                        <td style={{ minWidth: 180 }}>
                          <div className="seats-line">
                            <span>
                              {e.ticketsSold} / {e.capacity}
                            </span>
                            <span>{Math.round(pct)}%</span>
                          </div>
                          <div className="meter" style={{ marginTop: 6 }}>
                            <span style={{ width: `${Math.max(pct, 2)}%` }} />
                          </div>
                        </td>
                        <td className="right">
                          <Link to={`/events/${e.id}/edit`} className="btn btn-ghost btn-sm">
                            Изменить
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

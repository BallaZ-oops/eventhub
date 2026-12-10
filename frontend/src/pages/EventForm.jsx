import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { ArrowLeft, Eye } from 'lucide-react'
import { api } from '../api.js'
import { Alert, EventCard, Field, PageBand } from '../components.jsx'
import { CATEGORIES, toLocalInput } from '../utils.js'

const inAWeek = () => {
  const d = new Date(Date.now() + 7 * 86400e3)
  d.setHours(19, 0, 0, 0)
  return toLocalInput(d)
}

const empty = {
  title: '',
  description: '',
  category: 'meetup',
  location: '',
  startsAt: inAWeek(),
  capacity: 50,
  imageUrl: '',
}

export default function EventForm() {
  const { id } = useParams()
  const editing = Boolean(id)
  const navigate = useNavigate()
  const [form, setForm] = useState(empty)
  const [sold, setSold] = useState(0)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [loaded, setLoaded] = useState(!editing)

  useEffect(() => {
    if (!editing) return
    api(`/events/${id}`)
      .then(({ event }) => {
        setForm({
          title: event.title,
          description: event.description,
          category: event.category,
          location: event.location,
          startsAt: toLocalInput(event.startsAt),
          capacity: event.capacity,
          imageUrl: event.imageUrl || '',
        })
        setSold(event.ticketsSold)
        setLoaded(true)
      })
      .catch((e) => setError(e.message))
  }, [editing, id])

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const body = {
        ...form,
        startsAt: new Date(form.startsAt).toISOString(),
        capacity: Number(form.capacity),
      }
      const { event } = await api(editing ? `/events/${id}` : '/events', {
        method: editing ? 'PUT' : 'POST',
        body,
      })
      navigate(`/events/${event.id}`)
    } catch (e) {
      setError(e.message)
      setSaving(false)
    }
  }

  if (!loaded) return <div className="container page">{error ? <Alert>{error}</Alert> : <div className="loader" />}</div>

  const capacity = Math.max(Number(form.capacity) || 1, 1)
  const preview = {
    id: id || 'preview',
    title: form.title || 'Название мероприятия',
    category: form.category,
    location: form.location || 'Место проведения',
    startsAt: form.startsAt ? new Date(form.startsAt) : new Date(),
    capacity,
    ticketsSold: sold,
    seatsLeft: Math.max(capacity - sold, 0),
    imageUrl: /^https?:\/\//.test(form.imageUrl) ? form.imageUrl : null,
  }

  return (
    <>
      <PageBand
        title={editing ? 'Редактирование' : 'Новое мероприятие'}
        sub="Справа видно, как карточка будет выглядеть на афише."
        action={
          <Link to={editing ? `/events/${id}` : '/organizer'} className="btn btn-ghost">
            <ArrowLeft size={18} />
            Назад
          </Link>
        }
      />
      <div className="container lift">
      <div className="event-layout" style={{ marginTop: 0 }}>
        <form className="panel form" onSubmit={submit}>
          <Field label="Название">
            <input className="input" required minLength={3} value={form.title} onChange={set('title')} />
          </Field>
          <div className="row">
            <Field label="Категория">
              <select className="input" value={form.category} onChange={set('category')}>
                {Object.entries(CATEGORIES).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Количество мест" hint={sold ? `Уже выдано ${sold}: меньше нельзя` : undefined}>
              <input className="input" type="number" min={Math.max(sold, 1)} required value={form.capacity} onChange={set('capacity')} />
            </Field>
          </div>
          <div className="row">
            <Field label="Дата и время">
              <input className="input" type="datetime-local" required value={form.startsAt} onChange={set('startsAt')} />
            </Field>
            <Field label="Место">
              <input className="input" required placeholder="Площадка и адрес" value={form.location} onChange={set('location')} />
            </Field>
          </div>
          <Field label="Обложка" hint="Ссылка на изображение (https://…). Без неё будет цветная обложка категории">
            <input className="input" type="url" value={form.imageUrl} onChange={set('imageUrl')} />
          </Field>
          <Field label="Описание">
            <textarea className="input" rows={7} value={form.description} onChange={set('description')} />
          </Field>
          <Alert>{error}</Alert>
          <div>
            <button className="btn btn-primary btn-lg" disabled={saving}>
              {saving ? 'Сохраняем…' : editing ? 'Сохранить изменения' : 'Опубликовать'}
            </button>
          </div>
        </form>

        <aside className="ticket-panel" style={{ boxShadow: 'none', background: 'var(--ground-2)' }}>
          <span className="badge" style={{ justifySelf: 'start' }}>
            <Eye size={13} />
            Так карточку увидят на афише
          </span>
          <div style={{ pointerEvents: 'none' }}>
            <EventCard event={preview} />
          </div>
        </aside>
      </div>
      </div>
    </>
  )
}

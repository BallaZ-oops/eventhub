import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import QRCode from 'qrcode'
import { AlertCircle, CheckCircle2, Clock, Flame, MapPin } from 'lucide-react'
import { CATEGORIES, CATEGORY_ICONS, catColor, dayOf, formatTime, monthOf, plural, weekdayOf } from './utils.js'

export function Alert({ type = 'error', children }) {
  if (!children) return null
  const Icon = type === 'error' ? AlertCircle : CheckCircle2
  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <Icon size={18} aria-hidden="true" />
      <span>{children}</span>
    </div>
  )
}

export function Field({ label, hint, children }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
      {hint && <span className="field-hint">{hint}</span>}
    </label>
  )
}

// Moving dusk gradient over the Ala-Too ridge: the background of every dark band.
export function Dusk({ ridge = true }) {
  return (
    <div className="dusk" aria-hidden="true">
      <span />
      <span />
      <span />
      <span />
      <span />
      {ridge && (
        <svg className="ridge" viewBox="0 0 1440 200" preserveAspectRatio="none">
          <path
            fill="currentColor"
            d="M0 200V130l70-38 52 22 88-64 64 40 46-26 96 70 70-46 58 18 104-86 74 58 40-20 92 72 66-40 62 30 88-70 76 52 52-24 96 66 58-30 48 18 74-44 38 20v156z"
          />
        </svg>
      )}
      <div className="grain" />
    </div>
  )
}

// A card that tilts toward the pointer in 3D; the shine follows the cursor.
export function Tilt({ children, className = '', max = 10 }) {
  const ref = useRef(null)
  const reduce = typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function move(e) {
    if (reduce) return
    const el = ref.current
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.classList.add('is-moving')
    el.style.setProperty('--ry', `${(x - 0.5) * max * 2}deg`)
    el.style.setProperty('--rx', `${(0.5 - y) * max * 2}deg`)
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }

  function leave() {
    const el = ref.current
    el.classList.remove('is-moving')
    el.style.setProperty('--rx', '0deg')
    el.style.setProperty('--ry', '0deg')
  }

  return (
    <div ref={ref} className={`tilt ${className}`} onPointerMove={move} onPointerLeave={leave}>
      {children}
      <div className="tilt-shine" />
    </div>
  )
}

export function useQr(text, size = 240) {
  const [src, setSrc] = useState(null)
  useEffect(() => {
    if (!text) return
    QRCode.toDataURL(text, { width: size, margin: 0, color: { dark: '#0b1533', light: '#ffffff' } }).then(setSrc)
  }, [text, size])
  return src
}

// The ticket as a physical object: photo, details, perforation, QR stub.
export function TicketCard({ event, code, qr, status, children }) {
  const fallbackQr = useQr(qr ? null : code || `eventhub:event:${event.id}`)
  const Icon = CATEGORY_ICONS[event.category] || CATEGORY_ICONS.other
  return (
    <Tilt className="ticket3d" max={8}>
      <div className="ticket3d-photo" style={{ '--cat': catColor(event.category) }}>
        {event.imageUrl ? (
          <img src={event.imageUrl} alt="" loading="lazy" />
        ) : (
          <div className="cover-fallback">
            <Icon size={56} strokeWidth={1.5} />
          </div>
        )}
        <div className="ticket3d-head">
          <span className="badge glass">
            <Icon size={14} />
            {CATEGORIES[event.category]}
          </span>
          <h3>{event.title}</h3>
        </div>
      </div>
      <dl className="ticket3d-body">
        <div>
          <dt>Дата</dt>
          <dd className="tnum">
            {dayOf(event.startsAt)} {monthOf(event.startsAt)}
          </dd>
        </div>
        <div>
          <dt>Время</dt>
          <dd className="tnum">{formatTime(event.startsAt)}</dd>
        </div>
        <div>
          <dt>Вход</dt>
          <dd>Свободный</dd>
        </div>
      </dl>
      <div className="perforation" />
      <div className="ticket3d-stub">
        {qr || fallbackQr ? (
          <img src={qr || fallbackQr} alt="QR-код билета" width="96" height="96" />
        ) : (
          <div className="skeleton" style={{ width: 96, height: 96, borderRadius: 10, flex: 'none' }} />
        )}
        <div className="stack" style={{ gap: 6, minWidth: 0 }}>
          {status}
          {code ? (
            <span className="ticket3d-code" title={code}>
              {/* UUID shown in two even groups so it never leaves a stray character on its own line */}
              <span>{code.slice(0, 18)}</span>
              <span>{code.slice(19)}</span>
            </span>
          ) : (
            <span className="ticket3d-place">{event.location}</span>
          )}
          {children}
        </div>
      </div>
    </Tilt>
  )
}

// Dark dusk band that opens every app page, so the world does not stop at the home hero.
export function PageBand({ title, sub, action, children }) {
  return (
    <section className="band">
      <Dusk />
      <div className="container band-inner">
        <div>
          <h1 className="band-title">{title}</h1>
          {sub && <p className="band-sub">{sub}</p>}
        </div>
        {action}
      </div>
      {children}
    </section>
  )
}

export function Cover({ event, className = '', transitionName, children }) {
  const Icon = CATEGORY_ICONS[event.category] || CATEGORY_ICONS.other
  return (
    <div
      className={`cover ${className}`}
      style={{ '--cat': catColor(event.category), viewTransitionName: transitionName }}
    >
      {event.imageUrl ? (
        <img src={event.imageUrl} alt="" loading="lazy" />
      ) : (
        <div className="cover-fallback">
          <Icon size={64} strokeWidth={1.25} />
        </div>
      )}
      {children}
    </div>
  )
}

export function CategoryBadge({ category }) {
  const Icon = CATEGORY_ICONS[category] || CATEGORY_ICONS.other
  return (
    <span className="cover-cat glass">
      <Icon size={14} />
      {CATEGORIES[category]}
    </span>
  )
}

export function seatsFlag(event) {
  if (event.seatsLeft === 0) return { text: 'Мест нет', hot: true }
  const ratio = event.ticketsSold / event.capacity
  if (event.seatsLeft <= 5 || ratio >= 0.8) {
    return { text: `Осталось ${event.seatsLeft} ${plural(event.seatsLeft, 'место', 'места', 'мест')}`, hot: true }
  }
  return null
}

export function EventCard({ event }) {
  const flag = seatsFlag(event)
  const pct = Math.min((event.ticketsSold / event.capacity) * 100, 100)
  return (
    <Link
      to={`/events/${event.id}`}
      viewTransition
      className="event-card reveal"
      style={{ '--cat': catColor(event.category) }}
    >
      <Cover event={event} transitionName={`cover-${event.id}`}>
        <div className="cover-date glass">
          <b>{dayOf(event.startsAt)}</b>
          <small>{monthOf(event.startsAt)}</small>
        </div>
        <CategoryBadge category={event.category} />
        {flag && (
          <span className={`cover-flag ${flag.hot ? 'hot' : ''}`}>
            <Flame size={13} />
            {flag.text}
          </span>
        )}
      </Cover>
      <div className="event-card-body">
        <h3>{event.title}</h3>
        <p className="event-meta">
          <Clock size={15} />
          <span className="tnum">
            {weekdayOf(event.startsAt)}, {formatTime(event.startsAt)}
          </span>
        </p>
        <p className="event-meta">
          <MapPin size={15} />
          <span>{event.location}</span>
        </p>
        <div className="event-foot">
          <span className="badge badge-violet">Бесплатно</span>
          <span className="small muted tnum">
            {event.ticketsSold > 0 && `${event.ticketsSold} ${plural(event.ticketsSold, 'идёт', 'идут', 'идут')} · `}
            {event.capacity} {plural(event.capacity, 'место', 'места', 'мест')}
          </span>
        </div>
        <div className="meter" aria-hidden="true">
          <span style={{ width: `${Math.max(pct, 2)}%` }} />
        </div>
      </div>
    </Link>
  )
}

export function CardSkeleton() {
  return (
    <div aria-hidden="true">
      <div className="skeleton" style={{ aspectRatio: '4 / 3', borderRadius: 24 }} />
      <div className="skeleton" style={{ height: 20, marginTop: 16, width: '80%' }} />
      <div className="skeleton" style={{ height: 14, marginTop: 10, width: '60%' }} />
    </div>
  )
}

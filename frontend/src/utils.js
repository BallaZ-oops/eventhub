import { Footprints, Music, Palette, PartyPopper, Presentation, Telescope } from 'lucide-react'

export const CATEGORIES = {
  concert: 'Концерт',
  meetup: 'Митап',
  sport: 'Спорт',
  workshop: 'Мастер-класс',
  party: 'Вечеринка',
  other: 'Другое',
}

export const CATEGORY_ICONS = {
  concert: Music,
  meetup: Presentation,
  sport: Footprints,
  workshop: Palette,
  party: PartyPopper,
  other: Telescope,
}

export const catColor = (category) => `var(--c-${category || 'other'})`

export const ROLES = {
  user: 'Участник',
  organizer: 'Организатор',
  admin: 'Администратор',
}

export const formatDateTime = (value) =>
  new Date(value).toLocaleString('ru-RU', {
    day: 'numeric',
    month: 'long',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
  })

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', weekday: 'long' })

export const formatTime = (value) =>
  new Date(value).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })

export const dayOf = (value) => new Date(value).getDate()
export const monthOf = (value) => new Date(value).toLocaleString('ru-RU', { month: 'short' }).replace('.', '')
export const weekdayOf = (value) => new Date(value).toLocaleString('ru-RU', { weekday: 'short' })

// Local calendar key, e.g. 2026-12-11.
export const dayKey = (value) => {
  const d = new Date(value)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

// "через 3 дня", "сегодня", "завтра"
export function relativeDay(value) {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const d = new Date(value)
  d.setHours(0, 0, 0, 0)
  const days = Math.round((d - start) / 86400e3)
  if (days === 0) return 'сегодня'
  if (days === 1) return 'завтра'
  if (days > 1) return `через ${days} ${plural(days, 'день', 'дня', 'дней')}`
  return 'прошло'
}

// Date -> value for <input type="datetime-local"> in the user's time zone.
export function toLocalInput(value) {
  const d = new Date(value)
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset())
  return d.toISOString().slice(0, 16)
}

export function plural(n, one, few, many) {
  const mod10 = n % 10
  const mod100 = n % 100
  if (mod10 === 1 && mod100 !== 11) return one
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few
  return many
}

// .ics file so the event can be added to any calendar app.
export function downloadIcs(event) {
  const stamp = (d) => new Date(d).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
  const start = new Date(event.startsAt)
  const end = new Date(start.getTime() + 2 * 3600e3)
  const esc = (s) => String(s).replace(/[,;\\]/g, (c) => `\\${c}`).replace(/\n/g, '\\n')
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//EventHub//RU',
    'BEGIN:VEVENT',
    `UID:event-${event.id}@eventhub`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${esc(event.title)}`,
    `LOCATION:${esc(event.location)}`,
    `DESCRIPTION:${esc(event.description || '')}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')
  const url = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `eventhub-${event.id}.ics`
  a.click()
  URL.revokeObjectURL(url)
}

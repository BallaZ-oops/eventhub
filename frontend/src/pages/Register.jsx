import { useState } from 'react'
import { Link, Navigate } from 'react-router'
import { Lock, Mail, MailCheck, Megaphone, Ticket, UserRound } from 'lucide-react'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { Alert, Field } from '../components.jsx'
import AuthLayout from './AuthLayout.jsx'

export default function Register() {
  const { user } = useAuth()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'user' })
  const [error, setError] = useState('')
  const [done, setDone] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = await api('/auth/register', { method: 'POST', body: form })
      setDone(data.message)
    } catch (e) {
      setError(e.message)
    } finally {
      setBusy(false)
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  return (
    <AuthLayout>
      {done ? (
        <div className="auth-result">
          <div className="result-icon">
            <MailCheck size={38} />
          </div>
          <h1 className="page-title">Проверьте почту</h1>
          <p className="muted">
            Мы отправили письмо на <b>{form.email}</b>. Перейдите по ссылке из письма, чтобы активировать аккаунт.
            Ссылка действует 24 часа.
          </p>
          <Link to="/login" className="btn btn-primary btn-lg">
            Ко входу
          </Link>
        </div>
      ) : (
        <form className="form" onSubmit={submit}>
          <div>
            <h1 className="page-title">Создать аккаунт</h1>
            <p className="page-sub">Бесплатно. Понадобится только email.</p>
          </div>

          <div className="segmented" role="radiogroup" aria-label="Тип аккаунта" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}>
            <button
              type="button"
              role="radio"
              aria-checked={form.role === 'user'}
              className={form.role === 'user' ? 'active' : ''}
              onClick={() => setForm({ ...form, role: 'user' })}
            >
              <Ticket size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
              Хожу на события
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={form.role === 'organizer'}
              className={form.role === 'organizer' ? 'active' : ''}
              onClick={() => setForm({ ...form, role: 'organizer' })}
            >
              <Megaphone size={15} style={{ verticalAlign: -2, marginRight: 6 }} />
              Провожу события
            </button>
          </div>

          <Field label="Имя">
            <div className="with-icon">
              <UserRound size={18} />
              <input className="input" required minLength={2} autoComplete="name" value={form.name} onChange={set('name')} />
            </div>
          </Field>
          <Field label="Email">
            <div className="with-icon">
              <Mail size={18} />
              <input
                className="input"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={set('email')}
              />
            </div>
          </Field>
          <Field label="Пароль" hint="Не короче 8 символов">
            <div className="with-icon">
              <Lock size={18} />
              <input
                className="input"
                type="password"
                required
                minLength={8}
                autoComplete="new-password"
                value={form.password}
                onChange={set('password')}
              />
            </div>
          </Field>
          <Alert>{error}</Alert>
          <button className="btn btn-primary btn-lg" disabled={busy}>
            {busy ? 'Создаём…' : 'Создать аккаунт'}
          </button>
          <p className="muted small center">
            Уже есть аккаунт? <Link to="/login">Войти</Link>
          </p>
        </form>
      )}
    </AuthLayout>
  )
}

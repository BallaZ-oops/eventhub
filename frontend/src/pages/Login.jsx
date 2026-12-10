import { useState } from 'react'
import { Link, Navigate, useLocation, useNavigate } from 'react-router'
import { Lock, Mail, ShieldCheck } from 'lucide-react'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { Alert, Field } from '../components.jsx'
import AuthLayout from './AuthLayout.jsx'

export default function Login() {
  const { user, signIn } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [tempToken, setTempToken] = useState(null)
  const [error, setError] = useState(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  if (user) return <Navigate to={from} replace />

  async function run(fn) {
    setBusy(true)
    setError(null)
    setNotice('')
    try {
      await fn()
    } catch (e) {
      setError(e)
    } finally {
      setBusy(false)
    }
  }

  const submitPassword = (e) => {
    e.preventDefault()
    run(async () => {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } })
      if (data.twoFactorRequired) {
        setTempToken(data.tempToken)
      } else {
        signIn(data)
        navigate(from, { replace: true })
      }
    })
  }

  const submitCode = (e) => {
    e.preventDefault()
    run(async () => {
      const data = await api('/auth/login/2fa', { method: 'POST', body: { tempToken, code } })
      signIn(data)
      navigate(from, { replace: true })
    })
  }

  const resend = () =>
    run(async () => {
      const data = await api('/auth/resend-verification', { method: 'POST', body: { email } })
      setNotice(data.message)
    })

  return (
    <AuthLayout>
      {!tempToken ? (
        <form className="form" onSubmit={submitPassword}>
          <div>
            <h1 className="page-title">С возвращением</h1>
            <p className="page-sub">Войдите, чтобы получать билеты и управлять мероприятиями.</p>
          </div>
          <Field label="Email">
            <div className="with-icon">
              <Mail size={18} />
              <input
                className="input"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </Field>
          <Field label="Пароль">
            <div className="with-icon">
              <Lock size={18} />
              <input
                className="input"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </Field>
          <Alert>{error?.message}</Alert>
          {error?.code === 'EMAIL_NOT_VERIFIED' && (
            <button type="button" className="btn btn-ghost" onClick={resend} disabled={busy}>
              Отправить письмо ещё раз
            </button>
          )}
          <Alert type="success">{notice}</Alert>
          <button className="btn btn-primary btn-lg" disabled={busy}>
            {busy ? 'Входим…' : 'Войти'}
          </button>
          <p className="muted small center">
            Нет аккаунта? <Link to="/register">Зарегистрируйтесь</Link>
          </p>
        </form>
      ) : (
        <form className="form" onSubmit={submitCode}>
          <div className="result-icon">
            <ShieldCheck size={36} />
          </div>
          <div>
            <h1 className="page-title">Код подтверждения</h1>
            <p className="page-sub">Откройте Google Authenticator и введите 6-значный код для EventHub.</p>
          </div>
          <Field label="Код из приложения">
            <input
              className="input code-input"
              inputMode="numeric"
              autoComplete="one-time-code"
              placeholder="000000"
              pattern="\d{6}"
              maxLength={6}
              required
              autoFocus
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            />
          </Field>
          <Alert>{error?.message}</Alert>
          <button className="btn btn-primary btn-lg" disabled={busy || code.length !== 6}>
            Подтвердить и войти
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={() => {
              setTempToken(null)
              setCode('')
              setError(null)
            }}
          >
            Назад
          </button>
        </form>
      )}
    </AuthLayout>
  )
}

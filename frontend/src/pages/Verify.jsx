import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { BadgeCheck, MailX } from 'lucide-react'
import { api } from '../api.js'
import AuthLayout from './AuthLayout.jsx'

export default function Verify() {
  const { token } = useParams()
  const [state, setState] = useState({ status: 'loading', message: '' })
  // The token is single-use: make sure StrictMode's double effect does not send it twice.
  const sent = useRef(false)

  useEffect(() => {
    if (sent.current) return
    sent.current = true
    api('/auth/verify', { method: 'POST', body: { token } })
      .then((d) => setState({ status: 'ok', message: d.message }))
      .catch((e) => setState({ status: 'error', message: e.message }))
  }, [token])

  return (
    <AuthLayout>
      <div className="auth-result">
        {state.status === 'loading' && (
          <>
            <div className="loader" style={{ margin: 0 }} />
            <p className="muted">Подтверждаем email…</p>
          </>
        )}
        {state.status === 'ok' && (
          <>
            <div className="result-icon ok">
              <BadgeCheck size={40} />
            </div>
            <h1 className="page-title">Аккаунт активирован</h1>
            <p className="muted">{state.message}</p>
            <Link to="/login" className="btn btn-primary btn-lg">
              Войти
            </Link>
          </>
        )}
        {state.status === 'error' && (
          <>
            <div className="result-icon bad">
              <MailX size={38} />
            </div>
            <h1 className="page-title">Ссылка не сработала</h1>
            <p className="muted">{state.message}. Запросите новое письмо на странице входа.</p>
            <Link to="/login" className="btn btn-ghost btn-lg">
              Ко входу
            </Link>
          </>
        )}
      </div>
    </AuthLayout>
  )
}

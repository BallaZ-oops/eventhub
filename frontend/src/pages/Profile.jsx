import { useState } from 'react'
import { useNavigate } from 'react-router'
import { BadgeCheck, KeyRound, ShieldCheck, ShieldOff, Trash2, UserRound } from 'lucide-react'
import { api, setAccessToken } from '../api.js'
import { useAuth } from '../auth.jsx'
import { Alert, Field, PageBand } from '../components.jsx'
import { ROLES } from '../utils.js'

function ProfileForm() {
  const { user, setUser } = useAuth()
  const [name, setName] = useState(user.name)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [msg, setMsg] = useState({ type: '', text: '' })
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const body = { name }
    if (newPassword) Object.assign(body, { currentPassword, newPassword })
    setBusy(true)
    try {
      const data = await api('/users/me', { method: 'PATCH', body })
      setUser(data.user)
      setCurrentPassword('')
      setNewPassword('')
      setMsg({ type: 'success', text: newPassword ? 'Сохранено. Другие сеансы завершены.' : 'Сохранено' })
    } catch (e) {
      setMsg({ type: 'error', text: e.message })
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <h2 className="panel-title">
        <span className="panel-icon">
          <UserRound size={20} />
        </span>
        Личные данные
      </h2>
      <div className="row">
        <Field label="Имя">
          <input className="input" required minLength={2} value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Email" hint="Email изменить нельзя: он подтверждён">
          <input className="input" value={user.email} disabled />
        </Field>
      </div>
      <div className="row">
        <Field label="Текущий пароль">
          <input
            className="input"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
        </Field>
        <Field label="Новый пароль" hint="Оставьте пустым, чтобы не менять">
          <input
            className="input"
            type="password"
            minLength={8}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
        </Field>
      </div>
      <Alert type={msg.type}>{msg.text}</Alert>
      <div>
        <button className="btn btn-primary" disabled={busy}>
          {busy ? 'Сохраняем…' : 'Сохранить изменения'}
        </button>
      </div>
    </form>
  )
}

function TwoFactor() {
  const { user, setUser } = useAuth()
  const [setup, setSetup] = useState(null)
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState({ type: '', text: '' })

  const fail = (e) => setMsg({ type: 'error', text: e.message })

  async function start() {
    setMsg({ type: '', text: '' })
    try {
      setSetup(await api('/2fa/setup', { method: 'POST' }))
    } catch (e) {
      fail(e)
    }
  }

  async function confirm(e) {
    e.preventDefault()
    const action = user.twoFactorEnabled ? 'disable' : 'enable'
    try {
      const data = await api(`/2fa/${action}`, { method: 'POST', body: { code } })
      setUser({ ...user, twoFactorEnabled: action === 'enable' })
      setSetup(null)
      setCode('')
      setMsg({ type: 'success', text: data.message })
    } catch (e) {
      fail(e)
    }
  }

  const codeForm = (label) => (
    <form className="inline-form" onSubmit={confirm}>
      <input
        className="input code-input"
        inputMode="numeric"
        autoComplete="one-time-code"
        placeholder="000000"
        maxLength={6}
        aria-label="Код из приложения"
        value={code}
        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
      />
      <button className={`btn btn-lg ${user.twoFactorEnabled ? 'btn-danger' : 'btn-primary'}`} disabled={code.length !== 6}>
        {label}
      </button>
    </form>
  )

  return (
    <section className="panel form">
      <div className="panel-head">
        <h2 className="panel-title">
          <span className="panel-icon">
            <ShieldCheck size={20} />
          </span>
          Двухфакторная аутентификация
        </h2>
        {user.twoFactorEnabled ? (
          <span className="badge badge-ok">
            <span className="dot" />
            Включена
          </span>
        ) : (
          <span className="badge badge-warn">
            <span className="dot" />
            Выключена
          </span>
        )}
      </div>
      <p className="muted" style={{ maxWidth: '62ch' }}>
        При входе понадобится не только пароль, но и одноразовый код из Google Authenticator, Authy или другого
        приложения TOTP. Даже если пароль утечёт, без телефона в аккаунт не войти.
      </p>

      {user.twoFactorEnabled && (
        <>
          <p className="small">Чтобы отключить, введите текущий код из приложения:</p>
          {codeForm('Отключить 2FA')}
        </>
      )}

      {!user.twoFactorEnabled && !setup && (
        <div>
          <button className="btn btn-primary" onClick={start}>
            <ShieldCheck size={18} />
            Включить 2FA
          </button>
        </div>
      )}

      {!user.twoFactorEnabled && setup && (
        <div className="twofa-setup">
          <img src={setup.qr} alt="QR-код для приложения-аутентификатора" width="200" height="200" />
          <div className="stack-lg" style={{ gap: 20 }}>
            <ol className="steps">
              <li>Установите Google Authenticator, Authy или 1Password.</li>
              <li>
                <div>
                  Отсканируйте QR-код или введите ключ вручную:
                  <code className="secret">{setup.secret}</code>
                </div>
              </li>
              <li>Введите 6-значный код из приложения.</li>
            </ol>
            {codeForm('Подтвердить')}
          </div>
        </div>
      )}
      <Alert type={msg.type}>{msg.text}</Alert>
    </section>
  )
}

function DangerZone() {
  const { setUser } = useAuth()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  async function remove(e) {
    e.preventDefault()
    if (!window.confirm('Удалить аккаунт навсегда? Все ваши билеты и мероприятия будут удалены.')) return
    try {
      await api('/users/me', { method: 'DELETE', body: { password } })
      setAccessToken(null)
      setUser(null)
      navigate('/')
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <form className="panel form danger-zone" onSubmit={remove}>
      <h2 className="panel-title">
        <span className="panel-icon" style={{ background: 'var(--err-soft)', color: 'var(--err)' }}>
          <Trash2 size={20} />
        </span>
        Удаление аккаунта
      </h2>
      <p className="muted">Аккаунт, билеты и созданные мероприятия удалятся без возможности восстановления.</p>
      <div className="inline-form">
        <input
          className="input"
          type="password"
          placeholder="Пароль для подтверждения"
          aria-label="Пароль для подтверждения"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button className="btn btn-danger">Удалить аккаунт</button>
      </div>
      <Alert>{error}</Alert>
    </form>
  )
}

export default function Profile() {
  const { user } = useAuth()
  return (
    <>
      <PageBand
        title={
          <span className="profile-head">
            <span className="avatar avatar-lg">{user.name[0]?.toUpperCase()}</span>
            <span>{user.name}</span>
          </span>
        }
        sub={
          <span className="profile-badges">
            <span className="badge badge-dark">{ROLES[user.role]}</span>
            <span className="badge badge-ok">
              <BadgeCheck size={13} />
              Email подтверждён
            </span>
            {user.twoFactorEnabled ? (
              <span className="badge badge-ok">
                <KeyRound size={13} />
                2FA
              </span>
            ) : (
              <span className="badge badge-warn">
                <ShieldOff size={13} />
                Без 2FA
              </span>
            )}
          </span>
        }
      />
      <div className="narrow lift">
      <div className="stack-lg">
        <ProfileForm />
        <TwoFactor />
        <DangerZone />
      </div>
    </div>
    </>
  )
}

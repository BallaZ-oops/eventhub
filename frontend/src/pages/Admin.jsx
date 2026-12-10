import { useCallback, useEffect, useState } from 'react'
import { BadgeCheck, KeyRound, Megaphone, Search, UserPlus, Users } from 'lucide-react'
import { api } from '../api.js'
import { useAuth } from '../auth.jsx'
import { Alert, Field, PageBand } from '../components.jsx'
import { ROLES } from '../utils.js'

const ROLE_BADGE = { admin: 'badge-dark', organizer: 'badge-violet', user: '' }

const RoleSelect = ({ value, onChange, disabled, small }) => (
  <select
    className={`input ${small ? 'input-sm' : ''}`}
    value={value}
    onChange={onChange}
    disabled={disabled}
    aria-label="Роль"
  >
    {Object.entries(ROLES).map(([k, v]) => (
      <option key={k} value={k}>
        {v}
      </option>
    ))}
  </select>
)

function CreateUser({ onCreated }) {
  const blank = { name: '', email: '', password: '', role: 'user' }
  const [form, setForm] = useState(blank)
  const [error, setError] = useState('')
  const [ok, setOk] = useState('')
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    try {
      await api('/users', { method: 'POST', body: form })
      setOk(`Пользователь ${form.email} создан, email сразу подтверждён.`)
      setForm(blank)
      setError('')
      onCreated()
    } catch (e) {
      setError(e.message)
      setOk('')
    }
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <h2 className="panel-title">
        <span className="panel-icon">
          <UserPlus size={20} />
        </span>
        Новый пользователь
      </h2>
      <div className="row row-4">
        <Field label="Имя">
          <input className="input" required minLength={2} value={form.name} onChange={set('name')} />
        </Field>
        <Field label="Email">
          <input className="input" type="email" required value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Пароль">
          <input className="input" type="password" required minLength={8} value={form.password} onChange={set('password')} />
        </Field>
        <Field label="Роль">
          <RoleSelect value={form.role} onChange={set('role')} />
        </Field>
      </div>
      <Alert>{error}</Alert>
      <Alert type="success">{ok}</Alert>
      <div>
        <button className="btn btn-primary">
          <UserPlus size={17} />
          Создать
        </button>
      </div>
    </form>
  )
}

function UserRow({ u, isSelf, onChanged, onError }) {
  const [edit, setEdit] = useState(null)

  async function save() {
    try {
      await api(`/users/${u.id}`, { method: 'PUT', body: edit })
      setEdit(null)
      onChanged()
    } catch (e) {
      onError(e.message)
    }
  }

  async function remove() {
    if (!window.confirm(`Удалить пользователя ${u.email}? Его билеты и мероприятия тоже удалятся.`)) return
    try {
      await api(`/users/${u.id}`, { method: 'DELETE' })
      onChanged()
    } catch (e) {
      onError(e.message)
    }
  }

  if (edit) {
    return (
      <tr className="editing">
        <td>
          <input
            className="input input-sm"
            aria-label="Имя"
            value={edit.name}
            onChange={(e) => setEdit({ ...edit, name: e.target.value })}
          />
        </td>
        <td>
          <input
            className="input input-sm"
            aria-label="Email"
            value={edit.email}
            onChange={(e) => setEdit({ ...edit, email: e.target.value })}
          />
        </td>
        <td>
          <RoleSelect small value={edit.role} disabled={isSelf} onChange={(e) => setEdit({ ...edit, role: e.target.value })} />
        </td>
        <td>
          <label className="checkbox">
            <input
              type="checkbox"
              checked={edit.isVerified}
              onChange={(e) => setEdit({ ...edit, isVerified: e.target.checked })}
            />
            Подтверждён
          </label>
        </td>
        <td>{u.twoFactorEnabled ? 'Вкл' : '—'}</td>
        <td className="right nowrap">
          <button className="btn btn-primary btn-sm" onClick={save}>
            Сохранить
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setEdit(null)}>
            Отмена
          </button>
        </td>
      </tr>
    )
  }

  return (
    <tr>
      <td>
        <span className="person">
          <span className="avatar">{u.name[0]?.toUpperCase()}</span>
          <span>
            <b>{u.name}</b>
            {isSelf && <span className="muted small"> (вы)</span>}
            <span className="muted small" style={{ display: 'block' }}>
              с {new Date(u.createdAt).toLocaleDateString('ru-RU')}
            </span>
          </span>
        </span>
      </td>
      <td className="full muted">{u.email}</td>
      <td>
        <span className={`badge ${ROLE_BADGE[u.role]}`}>{ROLES[u.role]}</span>
      </td>
      <td>
        {u.isVerified ? (
          <span className="badge badge-ok">
            <BadgeCheck size={13} />
            Да
          </span>
        ) : (
          <span className="badge badge-warn">Ожидает</span>
        )}
      </td>
      <td>
        {u.twoFactorEnabled ? (
          <span className="badge badge-ok">
            <KeyRound size={13} />
            Вкл
          </span>
        ) : (
          <span className="muted">—</span>
        )}
      </td>
      <td className="right nowrap">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setEdit({ name: u.name, email: u.email, role: u.role, isVerified: u.isVerified })}
        >
          Изменить
        </button>
        {!isSelf && (
          <button className="btn btn-danger btn-sm" onClick={remove}>
            Удалить
          </button>
        )}
      </td>
    </tr>
  )
}

export default function Admin() {
  const { user } = useAuth()
  const [users, setUsers] = useState(null)
  const [q, setQ] = useState('')
  const [error, setError] = useState('')

  const load = useCallback(() => {
    api(`/users?q=${encodeURIComponent(q)}`)
      .then((d) => {
        setUsers(d.users)
        setError('')
      })
      .catch((e) => setError(e.message))
  }, [q])

  useEffect(() => {
    const timer = setTimeout(load, 250)
    return () => clearTimeout(timer)
  }, [load])

  const count = (fn) => (users ? users.filter(fn).length : '—')

  return (
    <>
      <PageBand title="Пользователи" sub="Создание, редактирование и удаление аккаунтов, роли и статус защиты." />
      <div className="container lift stack-lg">
        <dl className="stats">
          <div className="stat">
            <dt>
              <Users size={16} />
              {q ? 'Найдено' : 'Всего'}
            </dt>
            <dd>{users?.length ?? '—'}</dd>
          </div>
          <div className="stat">
            <dt>
              <BadgeCheck size={16} />
              Email подтверждён
            </dt>
            <dd>{count((u) => u.isVerified)}</dd>
          </div>
          <div className="stat">
            <dt>
              <Megaphone size={16} />
              Организаторов
            </dt>
            <dd>{count((u) => u.role === 'organizer')}</dd>
          </div>
          <div className="stat">
            <dt>
              <KeyRound size={16} />
              С 2FA
            </dt>
            <dd>{count((u) => u.twoFactorEnabled)}</dd>
          </div>
        </dl>

        <CreateUser onCreated={load} />

        <section className="stack">
          <div className="with-icon" style={{ maxWidth: 420 }}>
            <Search size={18} />
            <input
              className="input"
              type="search"
              placeholder="Поиск по имени или email"
              aria-label="Поиск пользователей"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <Alert>{error}</Alert>
          {users === null && !error && <div className="skeleton" style={{ height: 280 }} />}
          {users && (
            <div className="table-wrap">
              <table className="table table-cards">
                <thead>
                  <tr>
                    <th>Пользователь</th>
                    <th>Email</th>
                    <th>Роль</th>
                    <th>Подтверждён</th>
                    <th>2FA</th>
                    <th aria-label="Действия" />
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <UserRow key={u.id} u={u} isSelf={u.id === user.id} onChanged={load} onError={setError} />
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </>
  )
}

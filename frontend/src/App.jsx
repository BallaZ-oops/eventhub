import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router'
import { CalendarDays, LayoutDashboard, LogOut, Ticket, Users } from 'lucide-react'
import { RequireAuth, useAuth } from './auth.jsx'
import Home from './pages/Home.jsx'
import EventPage from './pages/EventPage.jsx'
import EventForm from './pages/EventForm.jsx'
import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import Verify from './pages/Verify.jsx'
import MyTickets from './pages/MyTickets.jsx'
import Profile from './pages/Profile.jsx'
import Organizer from './pages/Organizer.jsx'
import Admin from './pages/Admin.jsx'

export function Logo() {
  return (
    <Link to="/" className="logo" viewTransition>
      <span className="logo-mark" aria-hidden="true">
        <Ticket size={18} strokeWidth={2.4} />
      </span>
      EventHub
    </Link>
  )
}

// Pages that open on a dark photo / dusk band get a transparent header over it.
const DARK_TOP = /^\/($|events\/(\d+|new|\d+\/edit)$|tickets$|organizer$|admin$|profile$)/

function Header() {
  const { user, ready, signOut } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [scrolled, setScrolled] = useState(false)
  const onDark = DARK_TOP.test(pathname)
  const isOrganizer = user && ['organizer', 'admin'].includes(user.role)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [pathname])

  return (
    <header className={`header ${onDark ? 'on-dark' : ''} ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-inner">
        <Logo />
        <nav className="nav" aria-label="Основная навигация">
          <NavLink to="/" end viewTransition>
            <CalendarDays size={17} />
            Афиша
          </NavLink>
          {user && (
            <NavLink to="/tickets" viewTransition>
              <Ticket size={17} />
              Мои билеты
            </NavLink>
          )}
          {isOrganizer && (
            <NavLink to="/organizer" viewTransition>
              <LayoutDashboard size={17} />
              Организатору
            </NavLink>
          )}
          {user?.role === 'admin' && (
            <NavLink to="/admin" viewTransition>
              <Users size={17} />
              Пользователи
            </NavLink>
          )}
        </nav>
        <div className="header-actions">
          {ready && !user && (
            <>
              <Link to="/login" className="btn btn-ghost">
                Войти
              </Link>
              <Link to="/register" className="btn btn-primary">
                Регистрация
              </Link>
            </>
          )}
          {user && (
            <>
              <Link to="/profile" className="user-chip" title="Профиль" viewTransition>
                <span className="avatar">{user.name[0]?.toUpperCase()}</span>
                <span className="user-name">{user.name}</span>
              </Link>
              <button
                className="icon-btn"
                aria-label="Выйти"
                title="Выйти"
                onClick={async () => {
                  await signOut()
                  navigate('/')
                }}
              >
                <LogOut size={18} />
              </button>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Logo />
            <p style={{ maxWidth: 320 }}>Афиша Бишкека и электронные билеты: регистрация в один клик, QR-код на почту.</p>
          </div>
          <div>
            <h4>Афиша</h4>
            <ul>
              <li>
                <Link to="/">Ближайшие события</Link>
              </li>
              <li>
                <Link to="/tickets">Мои билеты</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Организаторам</h4>
            <ul>
              <li>
                <Link to="/register">Стать организатором</Link>
              </li>
              <li>
                <Link to="/organizer">Проверка билетов</Link>
              </li>
            </ul>
          </div>
          <div>
            <h4>Аккаунт</h4>
            <ul>
              <li>
                <Link to="/login">Вход</Link>
              </li>
              <li>
                <Link to="/profile">Профиль и 2FA</Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="footer-note">
          <span>© {new Date().getFullYear()} EventHub · учебный проект</span>
          <span>Мероприятия демонстрационные. Фото: Unsplash</span>
        </div>
      </div>
    </footer>
  )
}

function NotFound() {
  return (
    <div className="narrow page">
      <div className="empty">
        <h1 className="page-title">404</h1>
        <p className="muted">Такой страницы нет.</p>
        <Link to="/" className="btn btn-primary">
          На афишу
        </Link>
      </div>
    </div>
  )
}

const organizerOnly = ['organizer', 'admin']

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <Header />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/events/:id" element={<EventPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify/:token" element={<Verify />} />
          <Route
            path="/events/new"
            element={
              <RequireAuth roles={organizerOnly}>
                <EventForm />
              </RequireAuth>
            }
          />
          <Route
            path="/events/:id/edit"
            element={
              <RequireAuth roles={organizerOnly}>
                <EventForm />
              </RequireAuth>
            }
          />
          <Route
            path="/tickets"
            element={
              <RequireAuth>
                <MyTickets />
              </RequireAuth>
            }
          />
          <Route
            path="/profile"
            element={
              <RequireAuth>
                <Profile />
              </RequireAuth>
            }
          />
          <Route
            path="/organizer"
            element={
              <RequireAuth roles={organizerOnly}>
                <Organizer />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAuth roles={['admin']}>
                <Admin />
              </RequireAuth>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

import { MailCheck, QrCode, ShieldCheck } from 'lucide-react'
import { Dusk, TicketCard } from '../components.jsx'

const SAMPLE = {
  id: 0,
  title: 'Джазовый вечер на крыше',
  category: 'concert',
  location: 'Бишкек, ЦУМ, 8 этаж',
  startsAt: new Date(Date.now() + 86400e3).setHours(20, 0, 0, 0),
  imageUrl: 'https://images.unsplash.com/photo-1415201364774-f6f0bb35f28f?w=900&q=75&auto=format&fit=crop',
}

// Two columns: the form on the left, a dusk panel explaining the account's guarantees on the right.
export default function AuthLayout({ children }) {
  return (
    <div className="auth">
      <div className="auth-form">
        <div className="auth-card">{children}</div>
      </div>
      <aside className="auth-side">
        <Dusk />
        <TicketCard
          event={SAMPLE}
          code="пример билета"
          status={<span className="badge badge-violet">Пример</span>}
        />
        <div className="auth-points">
          <ul>
            <li>
              <span className="glass">
                <MailCheck size={20} />
              </span>
              <div>
                <b>Подтверждение email</b>
                <span>Аккаунт активируется по ссылке из письма.</span>
              </div>
            </li>
            <li>
              <span className="glass">
                <ShieldCheck size={20} />
              </span>
              <div>
                <b>Двухфакторная защита</b>
                <span>Код из Google Authenticator при каждом входе.</span>
              </div>
            </li>
            <li>
              <span className="glass">
                <QrCode size={20} />
              </span>
              <div>
                <b>Билет с QR-кодом</b>
                <span>Приходит на почту и хранится в «Моих билетах».</span>
              </div>
            </li>
          </ul>
        </div>
      </aside>
    </div>
  )
}

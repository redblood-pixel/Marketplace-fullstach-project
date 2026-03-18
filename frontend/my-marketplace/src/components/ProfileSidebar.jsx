// src/components/ProfileSidebar.jsx
import { useState } from 'react'

// ─── Mock data ────────────────────────────────────────────────────────────────

const mockUser = {
  name: 'Александр Петров',
  email: 'alex.petrov@mail.ru',
  memberSince: '2022',
}

const mockOrders = [
  { id: 'ORD-4821', date: '12 марта 2025',   status: 'delivered',  total: 5490, items: 2 },
  { id: 'ORD-4756', date: '3 марта 2025',    status: 'in_transit', total: 3000, items: 1 },
  { id: 'ORD-4601', date: '18 февраля 2025', status: 'delivered',  total: 1890, items: 3 },
  { id: 'ORD-4502', date: '5 февраля 2025',  status: 'cancelled',  total: 890,  items: 1 },
]

const mockFavorites = [
  { id: 5,  name: 'Умные часы Lite',      price: 5990, category: 'Электроника' },
  { id: 8,  name: 'Кроссовки Run Ultra',  price: 7800, category: 'Спорт'       },
  { id: 15, name: 'Смарт-колонка Mini',   price: 4200, category: 'Электроника' },
  { id: 2,  name: 'Кожаный кошелёк Slim', price: 890,  category: 'Аксессуары'  },
]

const mockNotifications = [
  { id: 1, text: 'Ваш заказ ORD-4756 в пути',             time: '2 часа назад',  read: false, icon: '🚚' },
  { id: 2, text: 'Скидка 15% на электронику сегодня',     time: '5 часов назад', read: false, icon: '🏷️' },
  { id: 3, text: 'Новинки в категории Спорт',              time: 'вчера',         read: false, icon: '⚡' },
  { id: 4, text: 'Заказ ORD-4821 успешно доставлен',       time: '14 марта',      read: true,  icon: '✅' },
  { id: 5, text: 'Пополнение каталога: 120 новых товаров', time: '10 марта',      read: true,  icon: '🛍️' },
]

const categoryIcons = {
  Электроника: '⚡', Аксессуары: '✦', Дом: '◈', Сумки: '◉', Спорт: '◎', Канцелярия: '◇',
}

const statusConfig = {
  delivered:  { label: 'Доставлен',      color: 'bg-emerald-50 text-emerald-600' },
  in_transit: { label: 'В пути',         color: 'bg-blue-50 text-blue-600'       },
  cancelled:  { label: 'Отменён',        color: 'bg-red-50 text-red-500'         },
  processing: { label: 'Обрабатывается', color: 'bg-amber-50 text-amber-600'     },
}

const NAV_ITEMS = [
  { id: 'orders',        label: 'Покупки',     icon: '🛍️', badge: 14 },
  { id: 'favorites',     label: 'Избранное',   icon: '♡',  badge: 38 },
  { id: 'notifications', label: 'Уведомления', icon: '🔔', badge: 3  },
  { id: 'settings',      label: 'Настройки',   icon: '⚙️', badge: null },
]

// ─── Panels ───────────────────────────────────────────────────────────────────

function OrdersPanel() {
  return (
    <div className="space-y-3">
      {mockOrders.map((order) => {
        const s = statusConfig[order.status]
        return (
          <div key={order.id} className="bg-slate-50 rounded-xl p-4 hover:bg-slate-100 transition-colors cursor-pointer">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-black text-slate-700 tracking-wide">{order.id}</span>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${s.color}`}>{s.label}</span>
            </div>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-slate-400">{order.date}</p>
                <p className="text-xs text-slate-500 mt-0.5">{order.items} {order.items === 1 ? 'товар' : 'товара'}</p>
              </div>
              <p className="text-sm font-black text-slate-900">₽{order.total.toLocaleString('ru-RU')}</p>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function FavoritesPanel() {
  const [favs, setFavs] = useState(mockFavorites)
  return (
    <div className="space-y-3">
      {favs.length === 0 && <p className="text-center text-slate-400 text-sm py-8">Список избранного пуст</p>}
      {favs.map((item) => {
        const icon = categoryIcons[item.category] || '◆'
        return (
          <div key={item.id} className="flex items-center gap-3 bg-slate-50 rounded-xl p-3 hover:bg-slate-100 transition-colors">
            <div className="w-12 h-12 flex-shrink-0 rounded-xl bg-gradient-to-br from-slate-200 to-slate-300 flex items-center justify-center text-lg opacity-40 select-none">
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-800 truncate">{item.name}</p>
              <p className="text-xs font-black text-slate-900 mt-0.5">₽{item.price.toLocaleString('ru-RU')}</p>
            </div>
            <button
              onClick={() => setFavs((p) => p.filter((f) => f.id !== item.id))}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-slate-300 hover:text-red-400 hover:bg-red-50 transition-all flex-shrink-0"
            >
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        )
      })}
    </div>
  )
}

function NotificationsPanel() {
  const [notifs, setNotifs] = useState(mockNotifications)
  const unread = notifs.filter((n) => !n.read).length
  return (
    <div>
      {unread > 0 && (
        <button
          onClick={() => setNotifs((p) => p.map((n) => ({ ...n, read: true })))}
          className="w-full text-right text-[11px] text-slate-400 hover:text-slate-700 underline underline-offset-2 mb-3 transition-colors"
        >
          Отметить все как прочитанные
        </button>
      )}
      <div className="space-y-2">
        {notifs.map((n) => (
          <div key={n.id} className={`flex items-start gap-3 rounded-xl p-3 ${n.read ? '' : 'bg-blue-50'}`}>
            <span className="text-base flex-shrink-0 mt-0.5">{n.icon}</span>
            <div className="flex-1 min-w-0">
              <p className={`text-xs leading-snug ${n.read ? 'text-slate-500' : 'text-slate-800 font-semibold'}`}>{n.text}</p>
              <p className="text-[10px] text-slate-400 mt-1">{n.time}</p>
            </div>
            {!n.read && <div className="w-1.5 h-1.5 rounded-full bg-blue-500 flex-shrink-0 mt-1.5" />}
          </div>
        ))}
      </div>
    </div>
  )
}

function SettingsPanel() {
  const [name, setName]       = useState(mockUser.name)
  const [email, setEmail]     = useState(mockUser.email)
  const [saved, setSaved]     = useState(false)
  const [pushOn, setPushOn]   = useState(true)
  const [emailOn, setEmailOn] = useState(false)

  const Toggle = ({ value, onChange }) => (
    <button
      onClick={() => onChange(!value)}
      style={{ height: '22px' }}
      className={`w-10 rounded-full flex items-center px-0.5 flex-shrink-0 transition-all duration-200 ${value ? 'bg-slate-900' : 'bg-slate-200'}`}
    >
      <span className={`w-4 h-4 rounded-full bg-white shadow transition-transform duration-200 ${value ? 'translate-x-[18px]' : 'translate-x-0'}`} />
    </button>
  )

  return (
    <div className="space-y-5">
      <div className="space-y-3">
        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Профиль</p>
        <div>
          <label className="text-xs text-slate-500 font-medium mb-1 block">Имя</label>
          <input value={name} onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-100 rounded-xl text-sm text-slate-800 outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all" />
        </div>
        <div>
          <label className="text-xs text-slate-500 font-medium mb-1 block">Email</label>
          <input value={email} onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3 py-2.5 bg-slate-100 rounded-xl text-sm text-slate-800 outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all" />
        </div>
        <button
          onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 2000) }}
          className={`w-full py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${saved ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white hover:bg-slate-700'}`}
        >
          {saved ? '✓ Сохранено' : 'Сохранить'}
        </button>
      </div>
      <div className="space-y-3 pt-2 border-t border-slate-100">
        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Уведомления</p>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-700">Push-уведомления</span>
          <Toggle value={pushOn} onChange={setPushOn} />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-sm text-slate-700">Email-рассылка</span>
          <Toggle value={emailOn} onChange={setEmailOn} />
        </div>
      </div>
      <div className="pt-2 border-t border-slate-100">
        <button className="w-full py-2.5 rounded-xl text-sm font-bold text-red-500 border border-red-100 hover:bg-red-50 transition-colors">
          Выйти из аккаунта
        </button>
      </div>
    </div>
  )
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────

export default function ProfileSidebar({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('orders')
  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab)

  return (
    <>
      {/* Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
      />

      {/* Panel */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>

        {/* User header */}
        <div className="relative bg-slate-900 px-5 pt-10 pb-6 flex-shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
              <span className="text-2xl text-white/60 font-black select-none">{mockUser.name.charAt(0)}</span>
            </div>
            <div className="min-w-0">
              <p className="text-white font-black text-base leading-tight truncate">{mockUser.name}</p>
              <p className="text-slate-400 text-xs mt-0.5 truncate">{mockUser.email}</p>
              <p className="text-slate-500 text-[10px] mt-1">С нами с {mockUser.memberSince} года</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-shrink-0 border-b border-slate-100">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-colors border-b border-slate-100 last:border-0 ${
                activeTab === item.id
                  ? 'bg-slate-50 font-black text-slate-900'
                  : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <span className="text-base w-5 text-center">{item.icon}</span>
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge != null && item.badge > 0 && (
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === item.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'}`}>
                  {item.badge}
                </span>
              )}
              <svg className={`w-3.5 h-3.5 text-slate-300 transition-transform ${activeTab === item.id ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">{activeNav?.label}</h2>
          {activeTab === 'orders'        && <OrdersPanel />}
          {activeTab === 'favorites'     && <FavoritesPanel />}
          {activeTab === 'notifications' && <NotificationsPanel />}
          {activeTab === 'settings'      && <SettingsPanel />}
        </div>
      </div>
    </>
  )
}

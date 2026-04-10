import { useState } from 'react'
import { useAuth } from '../context/AuthContext'


function OrdersPanel() { return <div className="p-4 text-center text-sm text-slate-400">История заказов...</div>; }
function FavoritesPanel() { return <div className="p-4 text-center text-sm text-slate-400">Избранное...</div>; }
function NotificationsPanel() { return <div className="p-4 text-center text-sm text-slate-400">Уведомления...</div>; }

function SettingsPanel() {
  const { user, logout } = useAuth();

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Профиль</p>
        <div>
          <label className="text-xs text-slate-500 font-medium mb-1 block">Email</label>
          <input value={user?.email || ''} readOnly
            className="w-full px-3 py-2.5 bg-slate-100 rounded-xl text-sm text-slate-800 outline-none cursor-not-allowed" />
        </div>
        <div className="pt-4">
          <button onClick={logout}
            className="w-full py-3 rounded-xl text-sm font-bold text-red-500 border border-red-100 hover:bg-red-50 transition-colors flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
            Выйти из аккаунта
          </button>
        </div>
      </div>
    </div>
  )
}

const NAV_ITEMS = [
  { id: 'orders', label: 'Покупки', icon: '🛍️', badge: null },
  { id: 'favorites', label: 'Избранное', icon: '♡', badge: null },
  { id: 'notifications', label: 'Уведомления', icon: '🔔', badge: null },
  { id: 'settings', label: 'Настройки', icon: '⚙️', badge: null },
]

export default function ProfileSidebar({ isOpen, onClose }) {
  const [activeTab, setActiveTab] = useState('orders')
  const { user } = useAuth();
  const activeNav = NAV_ITEMS.find((n) => n.id === activeTab)

  const displayName = user?.name || user?.email?.split('@')[0] || 'Пользователь';
  const displayEmail = user?.email || '';
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <>
      {/* Backdrop */}
      <div onClick={onClose} className={`fixed inset-0 bg-black/30 backdrop-blur-sm z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} />

      {/* Panel */}
      <div className={`fixed top-0 right-0 h-full w-full max-w-sm bg-white z-50 flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>

        {/* User header */}
        <div className="relative bg-slate-900 px-5 pt-10 pb-6 flex-shrink-0">
          <button onClick={onClose} className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
              <span className="text-2xl text-white/60 font-black select-none">{initial}</span>
            </div>
            <div className="min-w-0">
              <p className="text-white font-black text-base leading-tight truncate">{displayName}</p>
              <p className="text-slate-400 text-xs mt-0.5 truncate">{displayEmail}</p>
              <p className="text-slate-500 text-[10px] mt-1">Активный пользователь</p>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-shrink-0 border-b border-slate-100">
          {NAV_ITEMS.map((item) => (
            <button key={item.id} onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-5 py-3.5 text-sm transition-colors border-b border-slate-100 last:border-0 ${
                activeTab === item.id ? 'bg-slate-50 font-black text-slate-900' : 'font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}>
              <span className="text-base w-5 text-center">{item.icon}</span>
              <span className="flex-1 text-left">{item.label}</span>
              {item.badge != null && item.badge > 0 && (
                <span className={`text-[10px] font-black px-2 py-0.5 rounded-full ${activeTab === item.id ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-500'}`}>{item.badge}</span>
              )}
              <svg className={`w-3.5 h-3.5 text-slate-300 transition-transform ${activeTab === item.id ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <h2 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4">{activeNav?.label}</h2>
          {activeTab === 'orders' && <OrdersPanel />}
          {activeTab === 'favorites' && <FavoritesPanel />}
          {activeTab === 'notifications' && <NotificationsPanel />}
          {activeTab === 'settings' && <SettingsPanel />}
        </div>
      </div>
    </>
  )
}

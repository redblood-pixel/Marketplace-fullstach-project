import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import ProfileSidebar from './ProfileSidebar'
import AuthModal from './AuthModal'

export default function AppHeader({ totalItems = 0 }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [authModalOpen, setAuthModalOpen] = useState(false)

  const { user, logout, isAuthenticated } = useAuth();

  const handleProfileClick = () => {
    if (isAuthenticated) {
      setSidebarOpen(true);
    } else {
      setAuthModalOpen(true);
    }
  };

  return (
    <>
      <header className="bg-white border-b border-slate-100 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center gap-3">
          <Link to="/" className="flex-shrink-0 bg-slate-900 text-white font-black text-sm px-4 py-2 rounded-xl tracking-tight hover:bg-slate-700 transition-colors">
            MARKET
          </Link>

          <button onClick={() => setMenuOpen(!menuOpen)} className="flex-shrink-0 w-10 h-10 flex flex-col items-center justify-center gap-1.5 rounded-xl hover:bg-slate-100 transition-colors">
            <span className="w-5 h-0.5 bg-slate-700 rounded block" />
            <span className="w-5 h-0.5 bg-slate-700 rounded block" />
            <span className="w-3 h-0.5 bg-slate-700 rounded block" />
          </button>

          <div className="flex-1 relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-sm">🔍</span>
            <input type="text" placeholder="Поиск товаров..." className="w-full pl-9 pr-4 py-2.5 bg-slate-100 rounded-xl text-sm text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all" />
          </div>

          <Link to="/cart" className="relative flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors">
            <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {totalItems > 0 && (
              <span className="absolute -top-1 -right-1 bg-slate-900 text-white text-[10px] font-black flex items-center justify-center rounded-full min-w-[18px] min-h-[18px] px-1">
                {totalItems}
              </span>
            )}
          </Link>

          <button onClick={handleProfileClick} className="flex-shrink-0 w-10 h-10 flex items-center justify-center rounded-xl hover:bg-slate-100 transition-colors">
            {isAuthenticated ? (
               <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center text-xs font-black">
                 {user?.name?.charAt(0).toUpperCase() || 'U'}
               </div>
            ) : (
               <svg className="w-5 h-5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
               </svg>
            )}
          </button>
        </div>

        {menuOpen && (
          <div className="border-t border-slate-100 bg-white px-4 py-3 flex gap-2 overflow-x-auto">
             <span className="text-xs text-slate-400">Категории...</span>
          </div>
        )}
      </header>

      {isAuthenticated && (
        <ProfileSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      )}

      {!isAuthenticated && (
        <AuthModal isOpen={authModalOpen} onClose={() => setAuthModalOpen(false)} />
      )}
    </>
  )
}

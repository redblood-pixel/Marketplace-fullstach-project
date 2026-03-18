// src/components/Layout.jsx
import AppHeader from './AppHeader'

// Layout — общая обёртка для всех страниц.
// Подключает AppHeader (с ProfileSidebar внутри) и Footer.
//
// Props:
//   children   — контент страницы
//   totalItems — кол-во товаров в корзине для бейджа в хедере
export default function Layout({ children, totalItems = 0 }) {
  return (
    <div
      className="min-h-screen bg-slate-50 flex flex-col"
      style={{ fontFamily: "'DM Sans', 'Segoe UI', sans-serif" }}
    >
      <AppHeader totalItems={totalItems} />

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-slate-100 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <span className="font-semibold text-slate-500">© 2023 Marketplace</span>
          <div className="flex gap-6">
            {['Privacy Policy', 'Terms of Service', 'Contact Us'].map((link) => (
              <a key={link} href="#" className="hover:text-slate-700 transition-colors">
                {link}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  )
}

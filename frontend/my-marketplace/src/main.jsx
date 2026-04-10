import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'  // ← именно react-dom/client, не react-dom
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import ProductFeed  from './pages/ProductFeed'
import ProductPage  from './pages/ProductPage'
import CatalogPage  from './pages/CatalogPage'
import CartPage     from './pages/CartPage'
import { AuthProvider } from './context/AuthContext'
import App from './App'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </StrictMode>
)

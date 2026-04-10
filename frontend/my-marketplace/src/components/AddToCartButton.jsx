import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import apiService from '../api/index';

/**
 * @param {Object} product
 * @param {Function} onCartChange
 */
export default function AddToCartButton({ product }) {
  const { user, isAuthenticated } = useAuth();

  const [qty, setQty] = useState(0); // Количество этого товара в корзине
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const [showLoginModal, setShowLoginModal] = useState(false);


  const handleAction = async () => {
    if (!isAuthenticated || !user) {
      window.dispatchEvent(new CustomEvent('open-auth-modal'));
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const newQty = qty + 1;

      // Отправляем запрос на бэкенд
      await apiService.addToCart({
        product_id: product.id,
        count: 1
      });

      setQty(newQty);

    } catch (err) {
      console.error("Failed to add to cart:", err);
      setError("Не удалось добавить товар");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <button disabled className="text-xs font-bold px-4 py-2 rounded-xl bg-slate-200 text-slate-400 cursor-wait whitespace-nowrap flex items-center justify-center gap-2">
        <span className="w-3 h-3 border-2 border-slate-400 border-t-transparent rounded-full animate-spin"></span>
        Добавление...
      </button>
    );
  }

  if (qty > 0) {
    return (
      <div className="flex items-center gap-0 border border-slate-200 rounded-xl overflow-hidden bg-white">
        <button
          onClick={async () => {
             if (qty === 1) {
             } else {
                const newQty = qty - 1;
                setQty(newQty);
             }
          }}
          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors font-bold text-base"
        >
          −
        </button>
        <span className="w-7 text-center text-sm font-black text-slate-900 select-none">
          {qty}
        </span>
        <button
          onClick={handleAction}
          className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors font-bold text-base"
        >
          +
        </button>
      </div>
    );
  }

  return (
    <button
      onClick={handleAction}
      className="text-xs font-bold px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-700 active:scale-95 transition-all duration-200 whitespace-nowrap shadow-lg shadow-slate-900/20"
    >
      В корзину
    </button>
  );
}

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import apiService from "../api/index";

const DISCOUNT_RATE = 0.1;

const categoryIcons = {
  Электроника: "⚡", Аксессуары: "✦", Дом: "◈",
  Сумки: "◉", Спорт: "◎", Канцелярия: "◇",
};

function CartItem({ item, onQtyChange, onRemove, isUpdating }) {
  const icon = categoryIcons[item.product?.category] || "◆";

  const product = item.product || {};
  const imageUrl = product.preview || product.image;
  const name = product.name || "Загрузка...";
  const price = product.price || 0;
  const category = product.category || "Разное";
  const badge = product.badge;

  return (
    <div className={`flex items-center gap-4 py-5 transition-opacity ${isUpdating ? 'opacity-50 pointer-events-none' : ''}`}>
      {/* Контейнер изображения */}
      <div className="relative flex-shrink-0 w-24 h-24 rounded-2xl overflow-hidden bg-slate-50 border border-slate-100">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={name}
            className="absolute inset-0 w-full h-full object-cover z-10"
            onError={(e) => { e.target.style.display = 'none'; }}
          />
        ) : null}
        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200">
          <span className="text-3xl opacity-20 select-none text-slate-400">{icon}</span>
        </div>
        {badge && (
          <span className="absolute top-2 left-2 bg-slate-900 text-white text-[9px] font-bold uppercase tracking-widest px-1.5 py-0.5 rounded-md z-20 shadow-sm">
            {badge}
          </span>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-slate-800 leading-snug truncate">{name}</p>
        <p className="text-xs text-slate-400 mt-0.5">{category}</p>
        <p className="text-base font-black text-slate-900 mt-1.5">
          ₽{(price * item.count).toLocaleString("ru-RU")}
          {item.count > 1 && (
            <span className="text-xs font-normal text-slate-400 ml-1.5">
              ₽{price.toLocaleString("ru-RU")} × {item.count}
            </span>
          )}
        </p>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
          <button
            onClick={() => onQtyChange(item.product_id, item.count - 1)}
            disabled={item.count <= 1 || isUpdating}
            className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors font-bold text-base">
            −
          </button>
          <span className="w-8 text-center text-sm font-black text-slate-900 select-none">{item.count}</span>
          <button
            onClick={() => onQtyChange(item.product_id, item.count + 1)}
            disabled={isUpdating}
            className="w-9 h-9 flex items-center justify-center text-slate-600 hover:bg-slate-100 transition-colors font-bold text-base">
            +
          </button>
        </div>
        <button
          onClick={() => onRemove(item.product_id)}
          disabled={isUpdating}
          className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 hover:text-red-500 hover:bg-red-50 active:scale-90 transition-all duration-200 disabled:opacity-50">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export default function CartPage() {
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [cartItems, setCartItems] = useState([]);
  const [productsMap, setProductsMap] = useState({});
  const [mergedItems, setMergedItems] = useState([]);

  const [loading, setLoading] = useState(true);
  const [updatingIds, setUpdatingIds] = useState(new Set());
  const [error, setError] = useState(null);

  const [promoInput, setPromoInput] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);
  const [checkoutDone, setCheckoutDone] = useState(false);

  useEffect(() => {
    const fetchCart = async () => {
      if (!isAuthenticated || !user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        const response = await apiService.getCart();
        const items = response.data.items || [];

        setCartItems(items);

        if (items.length === 0) {
          setMergedItems([]);
          setLoading(false);
          return;
        }

        const productIds = items.map(item => item.product_id);

        const productsResponse = await apiService.getProductsByIds(productIds);

        const map = {};
        productsResponse.data.forEach(p => {
          map[p.id] = p;
        });

        setProductsMap(map);

      } catch (err) {
        console.error("Failed to load cart:", err);
        setError("Не удалось загрузить корзину.");
        setCartItems([]);
        setProductsMap({});
      } finally {
        setLoading(false);
      }
    };

    fetchCart();
  }, [isAuthenticated, user]);

  useEffect(() => {
    if (cartItems.length === 0) {
      setMergedItems([]);
      return;
    }

    const merged = cartItems.map(cartItem => ({
      ...cartItem,
      product: productsMap[cartItem.product_id] || {}
    })).filter(item => item.product.id);

    setMergedItems(merged);
  }, [cartItems, productsMap]);

  const handleQtyChange = async (productId, newQty) => {
    if (newQty < 1 || !user) return;

    setUpdatingIds(prev => new Set(prev).add(productId));

    setCartItems(prev => prev.map(item =>
      item.product_id === productId ? { ...item, count: newQty } : item
    ));

    try {
      await apiService.updateCartItem(productId, { count: newQty });
    } catch (err) {
      console.error("Failed to update quantity:", err);
      const response = await apiService.getCart();
      setCartItems(response.data.items || []);
      alert("Не удалось обновить количество");
    } finally {
      setUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  const handleRemove = async (productId) => {
    if (!user) return;

    setUpdatingIds(prev => new Set(prev).add(productId));

    setCartItems(prev => prev.filter(item => item.product_id !== productId));

    try {
      await apiService.removeFromCart(productId);
    } catch (err) {
      console.error("Failed to remove item:", err);
      const response = await apiService.getCart();
      setCartItems(response.data.items || []);
      alert("Не удалось удалить товар");
    } finally {
      setUpdatingIds(prev => {
        const next = new Set(prev);
        next.delete(productId);
        return next;
      });
    }
  };

  const handleCheckout = async () => {
    if (!user) return;
    try {
      await apiService.clearCart();
      setCartItems([]);
      setProductsMap({});
      setMergedItems([]);
      setCheckoutDone(true);
    } catch (err) {
      console.error("Checkout failed:", err);
      alert("Ошибка при оформлении заказа");
    }
  };

  const subtotal = mergedItems.reduce((sum, item) => {
    const price = item.product?.price || 0;
    return sum + (price * item.count);
  }, 0);

  const totalQty = mergedItems.reduce((sum, item) => sum + item.count, 0);
  const discount = promoApplied ? Math.round(subtotal * DISCOUNT_RATE) : 0;
  const total = subtotal - discount;
  const isEmpty = mergedItems.length === 0;

  if (!loading && !isAuthenticated) {
    return (
      <div className="flex flex-col items-center justify-center py-28 text-center">
        <p className="text-slate-600 font-bold text-lg mb-4">Войдите, чтобы увидеть корзину</p>
        <button onClick={() => document.querySelector('button[aria-label="Profile"]')?.click()}
          className="px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-700">
          Войти
        </button>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex justify-center py-28">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
      </div>
    );
  }

  if (checkoutDone) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="w-20 h-20 rounded-2xl bg-emerald-50 flex items-center justify-center mb-5">
            <svg className="w-9 h-9 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <p className="text-slate-800 font-black text-xl">Заказ оформлен!</p>
          <p className="text-slate-400 text-sm mt-1">Мы свяжемся с вами в ближайшее время</p>
          <button onClick={() => { setCheckoutDone(false); navigate('/'); }}
            className="mt-6 px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-700 transition-colors">
            Вернуться в каталог
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Корзина</h1>
        {!isEmpty && (
          <p className="text-sm text-slate-400 mt-0.5">
            {totalQty} {totalQty === 1 ? "товар" : totalQty >= 2 && totalQty <= 4 ? "товара" : "товаров"}
          </p>
        )}
      </div>

      {isEmpty && !checkoutDone && (
        <div className="flex flex-col items-center justify-center py-28 text-center">
          <div className="w-20 h-20 rounded-2xl bg-slate-100 flex items-center justify-center mb-5">
            <svg className="w-9 h-9 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </div>
          <p className="text-slate-600 font-bold text-lg">Корзина пуста</p>
          <p className="text-slate-400 text-sm mt-1">Добавьте товары, чтобы оформить заказ</p>
          <button onClick={() => navigate('/catalog')}
            className="mt-6 px-6 py-2.5 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-slate-700 transition-colors">
            Перейти в каталог
          </button>
        </div>
      )}

      {!isEmpty && !checkoutDone && (
        <>
          <div className="bg-white rounded-2xl border border-slate-100 divide-y divide-slate-100 px-5 mb-6">
            {mergedItems.map((item) => (
              <CartItem
                key={item.product_id}
                item={item}
                onQtyChange={handleQtyChange}
                onRemove={handleRemove}
                isUpdating={updatingIds.has(item.product_id)}
              />
            ))}
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6">
            <h2 className="text-base font-black text-slate-900 mb-5">Ваша корзина</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Товары ({totalQty})</span>
                <span className="font-semibold text-slate-800">₽{subtotal.toLocaleString("ru-RU")}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-emerald-600">
                  <span className="font-medium">Скидка по промокоду</span>
                  <span className="font-bold">−₽{discount.toLocaleString("ru-RU")}</span>
                </div>
              )}
              <div className="flex justify-between pt-3 border-t border-slate-100">
                <span className="font-black text-slate-900 text-base">Итого</span>
                <span className="font-black text-slate-900 text-base">₽{total.toLocaleString("ru-RU")}</span>
              </div>
            </div>

            {!promoApplied ? (
              <div className="flex gap-2 mt-5">
                <input type="text" placeholder="Промокод" value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && promoInput.trim() && setPromoApplied(true)}
                  className="flex-1 px-4 py-2.5 bg-slate-100 rounded-xl text-sm text-slate-800 placeholder-slate-400 outline-none focus:ring-2 focus:ring-slate-900 focus:bg-white transition-all" />
                <button onClick={() => promoInput.trim() && setPromoApplied(true)}
                  className="px-4 py-2.5 bg-slate-200 text-slate-700 text-sm font-bold rounded-xl hover:bg-slate-300 transition-colors whitespace-nowrap">
                  Применить
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2 mt-5 px-4 py-2.5 bg-emerald-50 rounded-xl">
                <svg className="w-4 h-4 text-emerald-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span className="text-sm text-emerald-700 font-semibold">Промокод применён — скидка 10%</span>
                <button onClick={() => { setPromoApplied(false); setPromoInput(""); }}
                  className="ml-auto text-emerald-500 hover:text-emerald-700 text-xs underline">Убрать</button>
              </div>
            )}

            <button onClick={handleCheckout}
              className="mt-4 w-full py-3.5 bg-slate-900 text-white font-black text-sm rounded-xl hover:bg-slate-700 active:scale-[0.98] transition-all duration-200">
              Оформить заказ
            </button>
            <button onClick={() => navigate('/catalog')}
              className="mt-3 flex items-center justify-center gap-1.5 w-full text-xs text-slate-400 hover:text-slate-700 transition-colors">
              <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
              Продолжить покупки
            </button>
          </div>
        </>
      )}
    </div>
  );
}

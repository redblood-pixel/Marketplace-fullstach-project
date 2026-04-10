import { useState } from "react";

const categoryColors = {
  Электроника: "bg-blue-50 text-blue-600",
  Аксессуары:  "bg-amber-50 text-amber-600",
  Дом:         "bg-emerald-50 text-emerald-600",
  Сумки:       "bg-rose-50 text-rose-600",
  Спорт:       "bg-orange-50 text-orange-600",
  Канцелярия:  "bg-violet-50 text-violet-600",
};

const categoryIcons = {
  Электроника: "⚡",
  Аксессуары:  "✦",
  Дом:         "◈",
  Сумки:       "◉",
  Спорт:       "◎",
  Канцелярия:  "◇",
};

import { Link } from 'react-router-dom';

export default function ProductCard({ product, onCartChange, initialQty = 0 }) {
  const [qty, setQty] = useState(initialQty);

  const colorClass = categoryColors[product.category] || "bg-slate-50 text-slate-600";
  const icon       = categoryIcons[product.category]  || "◆";

  const handleAdd = () => {
    const next = qty + 1;
    setQty(next);
    onCartChange?.(product, next);
  };

  const handleIncrease = () => {
    const next = qty + 1;
    setQty(next);
    onCartChange?.(product, next);
  };

  const handleDecrease = () => {
    const next = Math.max(0, qty - 1);
    setQty(next);
    onCartChange?.(product, next);
  };

  return (
    <Link to={`/product/${product.id}`} className="block">
      <div className="group bg-white rounded-2xl border border-slate-100 overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col">

        {/* ── Image area ── */}
        <div className="relative bg-slate-50 h-44 flex items-center justify-center overflow-hidden">
          {product.preview ? (
            <img
              src={product.preview}
              alt={product.name}
              className="absolute inset-0 w-full h-full object-cover z-10"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          ) : null}

          <div className="absolute inset-0 bg-gradient-to-br from-slate-100 to-slate-200" />

          <span className="relative text-5xl opacity-20 group-hover:scale-110 transition-transform duration-500 select-none z-20">
            {icon}
          </span>

          <span className="absolute top-3 left-3 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded-md z-20">
            {product.badge}
          </span>
          <span className={`absolute top-3 right-3 text-[10px] font-semibold px-2 py-1 rounded-md ${colorClass} z-20`}>
            {product.category}
          </span>
        </div>

        <div className="p-4 flex flex-col flex-1">
          <p className="text-sm font-semibold text-slate-800 leading-snug mb-3 flex-1">
            {product.name}
          </p>

          <div className="flex items-center justify-between gap-2 mt-auto">
            <span className="text-lg font-black text-slate-900 tracking-tight">
              ₽{product.price.toLocaleString("ru-RU")}
            </span>

            {/* Cart control */}
            {qty === 0 ? (
              <button
                onClick={(e) => {
                  e.preventDefault();
                  handleAdd();
                }}
                className="text-xs font-bold px-4 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-700 active:scale-95 transition-all duration-200 whitespace-nowrap"
              >
                В корзину
              </button>
            ) : (
              <div className="flex items-center gap-0 border border-slate-200 rounded-xl overflow-hidden">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleDecrease();
                  }}
                  className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors font-bold text-base"
                  aria-label="Уменьшить"
                >
                  −
                </button>
                <span className="w-7 text-center text-sm font-black text-slate-900 select-none">
                  {qty}
                </span>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    handleIncrease();
                  }}
                  className="w-8 h-8 flex items-center justify-center text-slate-600 hover:bg-slate-100 active:bg-slate-200 transition-colors font-bold text-base"
                  aria-label="Увеличить"
                >
                  +
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}

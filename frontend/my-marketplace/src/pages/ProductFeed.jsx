import { useState } from "react";
import Layout from "../components/Layout";
import ProductCard from "../components/ProductCard";

const mockProducts = [
  { id: 1,  name: "Беспроводные наушники Pro", price: 2499, badge: "Хит продаж", category: "Электроника" },
  { id: 2,  name: "Кожаный кошелёк Slim",      price: 890,  badge: "Хит продаж", category: "Аксессуары"  },
  { id: 3,  name: "Термокружка 500мл",          price: 649,  badge: "Хит продаж", category: "Дом"         },
  { id: 4,  name: "Рюкзак городской Canvas",    price: 3200, badge: "Хит продаж", category: "Сумки"       },
  { id: 5,  name: "Умные часы Lite",            price: 5990, badge: "Хит продаж", category: "Электроника" },
  { id: 6,  name: "Механическая клавиатура",    price: 4750, badge: "Хит продаж", category: "Электроника" },
  { id: 7,  name: "Настольная лампа LED",       price: 1299, badge: "Хит продаж", category: "Дом"         },
  { id: 8,  name: "Кроссовки Run Ultra",        price: 7800, badge: "Хит продаж", category: "Спорт"       },
  { id: 9,  name: "Солнцезащитные очки Ray",    price: 2100, badge: "Хит продаж", category: "Аксессуары"  },
  { id: 10, name: "Портативная колонка",        price: 3400, badge: "Хит продаж", category: "Электроника" },
  { id: 11, name: "Йога-мат Premium",           price: 1850, badge: "Хит продаж", category: "Спорт"       },
  { id: 12, name: "Керамическая кружка",        price: 390,  badge: "Хит продаж", category: "Дом"         },
  { id: 13, name: "Велосипедный шлем",          price: 2650, badge: "Хит продаж", category: "Спорт"       },
  { id: 14, name: "Деревянная рамка А4",        price: 450,  badge: "Хит продаж", category: "Дом"         },
  { id: 15, name: "Смарт-колонка Mini",         price: 4200, badge: "Хит продаж", category: "Электроника" },
  { id: 16, name: "Поясная сумка Urban",        price: 1600, badge: "Хит продаж", category: "Сумки"       },
  { id: 17, name: "Блокнот Moleskine A5",       price: 720,  badge: "Хит продаж", category: "Канцелярия"  },
  { id: 18, name: "Зарядное USB-C 65W",         price: 1190, badge: "Хит продаж", category: "Электроника" },
  { id: 19, name: "Складной зонт Auto",         price: 850,  badge: "Хит продаж", category: "Аксессуары"  },
  { id: 20, name: "Гантели 2×5кг",             price: 2200, badge: "Хит продаж", category: "Спорт"       },
];

export default function ProductFeed() {
  const [cart, setCart]           = useState({});
  const [searchQuery, setSearchQuery] = useState("");

  const handleCartChange = (product, qty) => {
    setCart((prev) => {
      const next = { ...prev };
      if (qty === 0) delete next[product.id];
      else next[product.id] = qty;
      return next;
    });
  };

  const totalItems = Object.values(cart).reduce((sum, q) => sum + q, 0);

  const filtered = mockProducts.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout cartCount={totalItems} searchValue={searchQuery} onSearch={setSearchQuery}>
      <div className="max-w-6xl mx-auto px-4 py-8">

        <div className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Лента товаров</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {filtered.length}{" "}
              {filtered.length === 1 ? "товар" : filtered.length >= 2 && filtered.length <= 4 ? "товара" : "товаров"}
            </p>
          </div>
          {searchQuery && (
            <button onClick={() => setSearchQuery("")}
              className="text-xs text-slate-500 hover:text-slate-800 underline underline-offset-2 transition-colors">
              Сбросить поиск
            </button>
          )}
        </div>

        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {filtered.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                initialQty={cart[product.id] ?? 0}
                onCartChange={handleCartChange}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="text-6xl mb-4 opacity-20 select-none">◎</span>
            <p className="text-slate-500 font-semibold">Ничего не найдено</p>
            <p className="text-slate-400 text-sm mt-1">Попробуйте другой запрос</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

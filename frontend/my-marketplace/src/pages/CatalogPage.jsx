import { useState } from "react";
import Layout from "../components/Layout";

const mockCategories = [
  { id: 1,  name: "Электроника",  icon: "⚡", count: 1240, color: "from-blue-50 to-blue-100",       accent: "text-blue-500"    },
  { id: 2,  name: "Аксессуары",   icon: "✦", count: 834,  color: "from-amber-50 to-amber-100",     accent: "text-amber-500"   },
  { id: 3,  name: "Дом и сад",    icon: "◈", count: 672,  color: "from-emerald-50 to-emerald-100", accent: "text-emerald-500" },
  { id: 4,  name: "Сумки",        icon: "◉", count: 310,  color: "from-rose-50 to-rose-100",       accent: "text-rose-500"    },
  { id: 5,  name: "Спорт",        icon: "◎", count: 920,  color: "from-orange-50 to-orange-100",   accent: "text-orange-500"  },
  { id: 6,  name: "Канцелярия",   icon: "◇", count: 445,  color: "from-violet-50 to-violet-100",   accent: "text-violet-500"  },
  { id: 7,  name: "Одежда",       icon: "◐", count: 2100, color: "from-pink-50 to-pink-100",       accent: "text-pink-500"    },
  { id: 8,  name: "Обувь",        icon: "◑", count: 780,  color: "from-cyan-50 to-cyan-100",       accent: "text-cyan-500"    },
  { id: 9,  name: "Красота",      icon: "◌", count: 560,  color: "from-fuchsia-50 to-fuchsia-100", accent: "text-fuchsia-500" },
  { id: 10, name: "Продукты",     icon: "◍", count: 330,  color: "from-lime-50 to-lime-100",       accent: "text-lime-600"    },
  { id: 11, name: "Игрушки",      icon: "◆", count: 415,  color: "from-yellow-50 to-yellow-100",   accent: "text-yellow-500"  },
  { id: 12, name: "Книги",        icon: "▣", count: 1870, color: "from-teal-50 to-teal-100",       accent: "text-teal-500"    },
  { id: 13, name: "Авто",         icon: "▤", count: 690,  color: "from-slate-100 to-slate-200",    accent: "text-slate-500"   },
  { id: 14, name: "Музыка",       icon: "▥", count: 240,  color: "from-indigo-50 to-indigo-100",   accent: "text-indigo-500"  },
  { id: 15, name: "Животные",     icon: "▦", count: 510,  color: "from-green-50 to-green-100",     accent: "text-green-500"   },
  { id: 16, name: "Здоровье",     icon: "▧", count: 870,  color: "from-red-50 to-red-100",         accent: "text-red-500"     },
  { id: 17, name: "Туризм",       icon: "▨", count: 380,  color: "from-sky-50 to-sky-100",         accent: "text-sky-500"     },
  { id: 18, name: "Инструменты",  icon: "▩", count: 620,  color: "from-stone-100 to-stone-200",    accent: "text-stone-500"   },
  { id: 19, name: "Детям",        icon: "○", count: 950,  color: "from-purple-50 to-purple-100",   accent: "text-purple-500"  },
  { id: 20, name: "Подарки",      icon: "●", count: 290,  color: "from-rose-50 to-pink-100",       accent: "text-rose-400"    },
];

function CategoryCard({ category }) {
  return (
    <button className={`group relative bg-gradient-to-br ${category.color} rounded-2xl p-5 flex flex-col items-start gap-3 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all duration-300 text-left overflow-hidden w-full`}>
      <div className="absolute -right-3 -bottom-3 text-6xl opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-500 select-none pointer-events-none">
        {category.icon}
      </div>
      <span className={`text-2xl ${category.accent} group-hover:scale-110 transition-transform duration-300`}>
        {category.icon}
      </span>
      <div>
        <p className="text-sm font-bold text-slate-800 leading-tight">{category.name}</p>
        <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
          {category.count.toLocaleString("ru-RU")} товаров
        </p>
      </div>
    </button>
  );
}

export default function CatalogPage() {
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = mockCategories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout searchValue={searchQuery} onSearch={setSearchQuery}>
      <div className="max-w-6xl mx-auto px-4 py-8">

        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Каталог товаров</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {filtered.length}{" "}
              {filtered.length === 1 ? "категория" : filtered.length >= 2 && filtered.length <= 4 ? "категории" : "категорий"}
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
            {filtered.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="text-6xl mb-4 opacity-20 select-none">◎</span>
            <p className="text-slate-500 font-semibold">Категория не найдена</p>
            <p className="text-slate-400 text-sm mt-1">Попробуйте другой запрос</p>
          </div>
        )}
      </div>
    </Layout>
  );
}

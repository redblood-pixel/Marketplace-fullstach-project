import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import apiService from "../api";

function CategoryCard({ category }) {
  return (
    <button className={`group relative bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-5 flex flex-col items-start gap-3 hover:shadow-lg hover:-translate-y-1 active:scale-95 transition-all duration-300 text-left overflow-hidden w-full`}>
      <div className="absolute -right-3 -bottom-3 text-6xl opacity-10 group-hover:opacity-20 group-hover:scale-110 transition-all duration-500 select-none pointer-events-none">
        ◆
      </div>
      <span className="text-2xl text-slate-500 group-hover:scale-110 transition-transform duration-300">
        ◆
      </span>
      <div>
        <p className="text-sm font-bold text-slate-800 leading-tight">{category.name}</p>
        <p className="text-[11px] text-slate-400 mt-0.5 font-medium">
          {category.id} товаров
        </p>
      </div>
    </button>
  );
}

export default function CatalogPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        const response = await apiService.getCategories();
        setCategories(response.data);
        setError(null);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching categories:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-24">
          <p className="text-slate-500">Загрузка категорий...</p>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <p className="text-slate-500 font-semibold">Ошибка загрузки категорий</p>
          <p className="text-slate-400 text-sm mt-1">{error}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout searchValue={searchQuery} onSearch={setSearchQuery}>
      <div className="max-w-6xl mx-auto px-4 py-8">

        <div className="mb-8 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Каталог товаров</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {filtered.length} {" "}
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

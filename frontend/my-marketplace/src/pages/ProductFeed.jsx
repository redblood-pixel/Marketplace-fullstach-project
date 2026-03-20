import { useState, useEffect } from "react";
import Layout from "../components/Layout";
import ProductCard from "../components/ProductCard";
import apiService from "../api/index";

export default function ProductFeed() {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const response = await apiService.getProducts();
        setProducts(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch products. Please try again later.');
        console.error('Error fetching products:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const handleCartChange = (product, qty) => {
    setCart((prev) => {
      const next = { ...prev };
      if (qty === 0) delete next[product.id];
      else next[product.id] = qty;
      return next;
    });
  };

  const totalItems = Object.values(cart).reduce((sum, q) => sum + q, 0);

  const filtered = products.filter((p) =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Layout cartCount={totalItems} searchValue={searchQuery} onSearch={setSearchQuery}>
      <div className="max-w-6xl mx-auto px-4 py-8">

        <div className="mb-6 flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">Лента товаров</h1>
            <p className="text-sm text-slate-400 mt-0.5">
              {filtered.length} 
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

        {loading ? (
          <div className="flex justify-center py-24">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <span className="text-6xl mb-4 opacity-20 select-none">!</span>
            <p className="text-slate-500 font-semibold">{error}</p>
          </div>
        ) : filtered.length > 0 ? (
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

import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import Layout from "../components/Layout";
import ProductCard from "../components/ProductCard";
import apiService from "../api/index";
import AddToCartButton from "../components/AddToCartButton";

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <svg key={star} className={`w-3.5 h-3.5 ${star <= Math.round(rating) ? "text-amber-400" : "text-slate-200"}`} fill="currentColor" viewBox="0 0 20 20">
          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
        </svg>
      ))}
    </div>
  );
}

export default function ProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [similarProducts, setSimilarProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [activeThumb, setActiveThumb] = useState(0);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const productResponse = await apiService.getProduct(id);
        setProduct(productResponse.data);

        try {
          const similarResponse = await apiService.getSimilarProducts(id, 10);
          const filtered = similarResponse.data.filter(p => p.id !== id);
          setSimilarProducts(filtered);
        } catch (err) {
          console.warn("Не удалось загрузить похожие товары:", err);
          setSimilarProducts([]);
        }

      } catch (err) {
        setError('Не удалось загрузить товар. Попробуйте позже.');
        console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleCartChange = (item, qty) => {
    setCart((prev) => {
      const next = { ...prev };
      if (qty === 0) delete next[item.id];
      else next[item.id] = qty;
      return next;
    });
  };

  const totalItems = Object.values(cart).reduce((sum, q) => sum + q, 0);
  const mainQty = cart[product?.id] ?? 0;

  if (loading) {
    return (
      <Layout cartCount={totalItems}>
        <div className="flex justify-center py-24">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900"></div>
        </div>
      </Layout>
    );
  }

  if (error || !product) {
    return (
      <Layout cartCount={totalItems}>
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="text-6xl mb-4 opacity-20 select-none">!</span>
          <p className="text-slate-500 font-semibold">{error || 'Товар не найден'}</p>
          <Link to="/" className="mt-4 text-slate-900 font-bold underline">Вернуться на главную</Link>
        </div>
      </Layout>
    );
  }

  const allImages = [];
  if (product.preview) {
    allImages.push({ id: 'preview', url: product.preview, label: product.name });
  }
  if (product.images && Array.isArray(product.images)) {
    allImages.push(...product.images);
  }
  const safeActiveThumb = allImages.length > 0 ? Math.min(activeThumb, allImages.length - 1) : 0;
  const hasMultipleImages = allImages.length > 1;

  return (
    <div className="max-w-6xl mx-auto px-4 pb-12">

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-xs text-slate-400 py-3">
        <Link to="/" className="hover:text-slate-700">Главная</Link>
        <span>/</span>
        <Link to={`/catalog?category=${product.category}`} className="hover:text-slate-700">{product.category}</Link>
        <span>/</span>
        <span className="text-slate-600 font-medium truncate max-w-[160px]">{product.name}</span>
      </nav>

      {/* Product Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 mb-16">

        {/* Images Section (Ваш существующий код галереи) */}
        <div className="flex flex-col gap-3">
          <div className="relative rounded-2xl overflow-hidden bg-white border border-slate-100 h-96 shadow-sm group">
            {allImages.length > 0 ? (
              <>
                <img
                  src={allImages[safeActiveThumb].url}
                  alt={product.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 z-10"
                  onError={(e) => { e.target.style.display = 'none'; e.target.nextElementSibling.style.display = 'flex'; }}
                />
                <div className="absolute inset-0 bg-slate-50 flex items-center justify-center">
                  <span className="text-6xl text-slate-200">📦</span>
                </div>
              </>
            ) : (
              <div className="absolute inset-0 bg-slate-50 flex items-center justify-center">
                <span className="text-6xl text-slate-200">📦</span>
              </div>
            )}

            {hasMultipleImages && (
              <>
                <button onClick={() => setActiveThumb((p) => (p - 1 + allImages.length) % allImages.length)} className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow z-10">←</button>
                <button onClick={() => setActiveThumb((p) => (p + 1) % allImages.length)} className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 rounded-full flex items-center justify-center shadow z-10">→</button>
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                  {allImages.map((_, i) => (
                    <button key={i} onClick={() => setActiveThumb(i)} className={`h-1.5 rounded-full ${i === safeActiveThumb ? "bg-slate-900 w-4" : "bg-slate-400 w-1.5"}`} />
                  ))}
                </div>
              </>
            )}
          </div>

          {hasMultipleImages && (
            <div className="grid grid-cols-5 gap-2">
              {allImages.map((img, i) => (
                <button key={i} onClick={() => setActiveThumb(i)} className={`h-16 rounded-xl overflow-hidden border-2 ${i === safeActiveThumb ? "border-slate-900" : "border-slate-100"}`}>
                  <img src={img.url} className="w-full h-full object-cover" alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info Section */}
        <div className="flex flex-col gap-6">
          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight mb-3">{product.name}</h1>
            <div className="flex items-center gap-3 flex-wrap">
              <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg">{product.seller}</span>
              <div className="flex items-center gap-1.5">
                <StarRating rating={product.rating || 0} />
                <span className="text-sm font-bold text-slate-700">{product.rating || 0}</span>
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-3">О товаре</h2>
            <p className="text-slate-600 text-sm leading-relaxed mb-4">{product.description}</p>
            {/* Характеристики */}
            {product.specs && (
              <div className="divide-y divide-slate-100">
                {product.specs.map((spec, i) => (
                  <div key={i} className="flex items-center justify-between py-3">
                    <span className="text-sm text-slate-500">{spec.label}</span>
                    <span className="text-sm font-semibold text-slate-800">{spec.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <AddToCartButton
              product={product}
            />
        </div>
      </div>

      {similarProducts.length > 0 && (
        <section className="mt-16 border-t border-slate-100 pt-12">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Похожие товары</h2>
              <p className="text-sm text-slate-400 mt-0.5">Вам также может понравиться</p>
            </div>
            <Link to="/catalog" className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline underline-offset-2">
              Смотреть все
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
            {similarProducts.map((item) => (
              <ProductCard
                key={item.id}
                product={item}
                initialQty={cart[item.id] ?? 0}
                onCartChange={handleCartChange}
              />
            ))}
          </div>
        </section>
      )}

    </div>
  );
}

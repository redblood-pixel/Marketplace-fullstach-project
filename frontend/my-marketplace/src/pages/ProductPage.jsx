import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import Layout from "../components/Layout";
import ProductCard from "../components/ProductCard";
import apiService from "../api/index";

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

function ImagePlaceholder({ label, size = "normal" }) {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center gap-1 overflow-hidden">
      <div className="absolute inset-0 opacity-5"
        style={{ backgroundImage: "repeating-linear-gradient(45deg,#94a3b8 0,#94a3b8 1px,transparent 0,transparent 50%)", backgroundSize: "12px 12px" }} />
      <span className="text-slate-300 text-2xl select-none">◫</span>
      {size !== "thumb" && <span className="text-slate-400 text-xs font-medium">{label}</span>}
    </div>
  );
}

export default function ProductPage() {
  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [cart, setCart] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeThumb, setActiveThumb] = useState(0);
  const { id } = useParams(); 

  useEffect(() => {
    if (!id) return;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        // 5. ИСПОЛЬЗУЙ id ЗДЕСЬ
        const response = await apiService.getProduct(id); 
        setProduct(response.data);
        
        if (response.data.category) {
          const relatedResponse = await apiService.getProducts({ category: response.data.category, limit: 6 });
          setRelatedProducts(relatedResponse.data.filter(p => p.id !== response.data.id));
        }
        
        setError(null);
      } catch (err) {
        setError('Failed to fetch product details. Please try again later.');
        console.error('Error fetching product:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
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
          <p className="text-slate-500 font-semibold">{error || 'Product not found'}</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout cartCount={totalItems}>
      <div className="max-w-6xl mx-auto px-4 pb-12">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-400 py-3">
          <a href="/" className="hover:text-slate-700 transition-colors">Главная</a>
          <span>/</span>
          <a href="/catalog" className="hover:text-slate-700 transition-colors">{product.category}</a>
          <span>/</span>
          <span className="text-slate-600 font-medium truncate max-w-[160px]">{product.name}</span>
        </nav>

        {/* Product detail */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">

          {/* Images */}
          <div className="flex flex-col gap-3">
            <div className="relative rounded-2xl overflow-hidden bg-white border border-slate-100 h-96 shadow-sm">
              <ImagePlaceholder label={product.images?.[activeThumb]?.label || 'Product Image'} />
              {product.badge && (
                <span className="absolute top-4 left-4 bg-slate-900 text-white text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-lg">
                  {product.badge}
                </span>
              )}
              <button onClick={() => setActiveThumb((p) => (p - 1 + (product.images?.length || 1)) % (product.images?.length || 1))}
                className="absolute left-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow hover:bg-white transition-all">
                <svg className="w-4 h-4 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <button onClick={() => setActiveThumb((p) => (p + 1) % (product.images?.length || 1))}
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 bg-white/80 backdrop-blur-sm rounded-full flex items-center justify-center shadow hover:bg-white transition-all">
                <svg className="w-4 h-4 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              {product.images && product.images.length > 1 && (
                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
                  {product.images.map((_, i) => (
                    <button key={i} onClick={() => setActiveThumb(i)}
                      className={`h-1.5 rounded-full transition-all ${i === activeThumb ? "bg-slate-900 w-4" : "w-1.5 bg-slate-400/50"}`} />
                  ))}
                </div>
              )}
            </div>
            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-5 gap-2">
                {product.images.map((img, i) => (
                  <button key={img.id || i} onClick={() => setActiveThumb(i)}
                    className={`relative h-16 rounded-xl overflow-hidden border-2 transition-all duration-200 ${i === activeThumb ? "border-slate-900 shadow-md scale-105" : "border-slate-100 hover:border-slate-300"}`}
                  >
                    <ImagePlaceholder size="thumb" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col gap-6">
            <div>
              <h1 className="text-2xl font-black text-slate-900 tracking-tight leading-tight mb-3">{product.name}</h1>
              <div className="flex items-center gap-3 flex-wrap">
                <span className="bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-1.5 rounded-lg">{product.seller}</span>
                <div className="flex items-center gap-1.5">
                  <StarRating rating={product.rating} />
                  <span className="text-sm font-bold text-slate-700">{product.rating}</span>
                  <span className="text-xs text-slate-400">({product.reviewCount} отзывов)</span>
                </div>
              </div>
            </div>

            <div>
              <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-3">О товаре</h2>
              <div className="divide-y divide-slate-100">
                {product.specs && product.specs.map((spec, i) => (
                  <div key={i} className="flex items-center justify-between py-3 group">
                    <span className="text-sm text-slate-500 group-hover:text-slate-700 transition-colors">{spec.label}</span>
                    <span className="text-sm font-semibold text-slate-800">{spec.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-auto pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs text-slate-400 mb-0.5">Цена</p>
                  <p className="text-3xl font-black text-slate-900 tracking-tight">
                    ₽{(product.price * (mainQty || 1)).toLocaleString("ru-RU")}
                  </p>
                  {mainQty > 1 && (
                    <p className="text-xs text-slate-400 mt-0.5">₽{product.price.toLocaleString("ru-RU")} × {mainQty}</p>
                  )}
                </div>
                {mainQty === 0 ? (
                  <button onClick={() => handleCartChange(product, 1)}
                    className="px-8 py-3.5 rounded-xl font-black text-sm bg-slate-900 text-white hover:bg-slate-700 active:scale-95 transition-all duration-200">
                    В корзину
                  </button>
                ) : (
                  <div className="flex items-center border-2 border-slate-900 rounded-xl overflow-hidden">
                    <button onClick={() => handleCartChange(product, mainQty - 1)}
                      className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors font-bold text-xl">−</button>
                    <span className="w-10 text-center text-base font-black text-slate-900 select-none">{mainQty}</span>
                    <button onClick={() => handleCartChange(product, mainQty + 1)}
                      className="w-11 h-11 flex items-center justify-center text-slate-700 hover:bg-slate-100 transition-colors font-bold text-xl">+</button>
                  </div>
                )}
              </div>
              <button className="mt-3 w-full py-3 rounded-xl font-semibold text-sm text-slate-600 border border-slate-200 hover:border-slate-400 hover:text-slate-900 transition-all duration-200">
                Купить сейчас
              </button>
            </div>
          </div>
        </div>

        {/* Related */}
        <section className="mt-16">
          <div className="flex items-end justify-between mb-6">
            <div>
              <h2 className="text-xl font-black text-slate-900 tracking-tight">Похожие товары</h2>
              <p className="text-sm text-slate-400 mt-0.5">Вам также может понравиться</p>
            </div>
            <a href="/products?category=" className="text-xs font-semibold text-slate-500 hover:text-slate-900 underline underline-offset-2 transition-colors">
              Смотреть все
            </a>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} initialQty={cart[item.id] ?? 0} onCartChange={handleCartChange} />
            ))}
          </div>
        </section>
      </div>
    </Layout>
  );
}

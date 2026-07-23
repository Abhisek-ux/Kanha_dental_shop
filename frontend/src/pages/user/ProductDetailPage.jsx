import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Truck, Shield, ChevronRight, Minus, Plus, Check, Users, Clock } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard';
import ProductCarousel from '../../components/ProductCarousel.jsx';
import BulkPricingDisplay from '../../components/BulkPricingDisplay';
import ProductReviews from '../../components/ProductReviews.jsx';
import ProductQA from '../../components/ProductQA.jsx';
import { productService } from '../../services/product.service.js';
import { addRecentlyViewed, getRecentlyViewedIds } from '../../utils/recentlyViewed.js';
import { useSEO } from '../../hooks/useSEO.js';
import toast from 'react-hot-toast';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { products, wishlist, toggleWishlist } = useStore();
  const { addToCart } = useCart();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState('description');
  const [added, setAdded] = useState(false);

  const product = products.find(p => (p._id || p.id) === id);
  const related = products.filter(p => p.category === product?.category && (p._id || p.id) !== id).slice(0, 4);

  useSEO(product ? {
    title: `${product.name} — ${product.brand}`,
    description: product.description?.slice(0, 160) || `Buy ${product.name} by ${product.brand} online at Kanha Dental Shop.`,
    image: product.image,
  } : {});

  const [boughtTogether, setBoughtTogether] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);

  useEffect(() => {
    if (!product) return;
    const pid = product._id || product.id;

    // Track this product as viewed
    addRecentlyViewed(pid);

    // Fetch frequently-bought-together
    productService.getFrequentlyBoughtTogether(pid).then(data => {
      setBoughtTogether(data.products || data.data?.products || []);
    }).catch(() => {});

    // Resolve recently-viewed IDs (excluding current product) against loaded products
    const viewedIds = getRecentlyViewedIds().filter(vid => vid !== pid);
    const viewedProducts = viewedIds
      .map(vid => products.find(p => (p._id || p.id) === vid))
      .filter(Boolean)
      .slice(0, 8);
    setRecentlyViewed(viewedProducts);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, product]);
  const isWishlisted = wishlist.includes(id);

  if (!product) return (
    <div className="max-w-7xl mx-auto px-4 py-16 text-center">
      <div className="text-5xl mb-4">😕</div>
      <h2 className="font-display text-2xl text-slate-800">Product not found</h2>
      <Link to="/products" className="btn-primary mt-4 inline-flex">Browse Products</Link>
    </div>
  );

  const handleAddToCart = () => {
    addToCart(product, qty);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({
        '@context': 'https://schema.org/',
        '@type': 'Product',
        name: product.name,
        image: product.image,
        description: product.description,
        brand: { '@type': 'Brand', name: product.brand },
        offers: {
          '@type': 'Offer',
          priceCurrency: 'INR',
          price: product.price,
          availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
        },
        ...(product.rating > 0 && {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: product.rating,
            reviewCount: product.reviews || 1,
          },
        }),
      }) }} />

      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-6">
        <Link to="/" className="hover:text-sky-600">Home</Link>
        <ChevronRight size={14} />
        <Link to="/products" className="hover:text-sky-600">Products</Link>
        <ChevronRight size={14} />
        <span className="text-slate-800 font-medium">{product.name}</span>
      </div>

      <div className="grid md:grid-cols-2 gap-10 mb-12">
        {/* Image */}
        <div className="card overflow-hidden aspect-square bg-slate-50">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover"
            onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=600&q=80'; }} />
        </div>

        {/* Details */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="badge bg-sky-100 text-sky-700">{product.brand}</span>
            {product.tags?.map(t => (
              <span key={t} className={`badge ${t === 'bestseller' ? 'bg-amber-100 text-amber-700' : 'bg-teal-100 text-teal-700'}`}>
                {t}
              </span>
            ))}
          </div>

          <h1 className="font-display text-3xl font-bold text-slate-800 mb-3">{product.name}</h1>

          {/* Rating */}
          <div className="flex items-center gap-3 mb-4">
            <div className="flex items-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} size={16} className={i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-200'} />
              ))}
            </div>
            <span className="text-sm font-semibold text-slate-700">{product.rating}</span>
            <span className="text-sm text-slate-500">({product.reviews} reviews)</span>
          </div>

          {/* Price */}
          <div className="flex items-center gap-3 mb-5">
            <span className="text-4xl font-bold text-slate-900">₹{product.price.toLocaleString()}</span>
            {product.mrp > product.price && (
              <>
                <span className="text-lg text-slate-400 line-through">₹{product.mrp.toLocaleString()}</span>
                <span className="badge bg-rose-100 text-rose-600 text-sm">{product.discount}% OFF</span>
              </>
            )}
          </div>

          {/* Stock */}
          <div className={`flex items-center gap-2 text-sm mb-5 ${product.stock > 0 ? 'text-teal-600' : 'text-rose-500'}`}>
            <div className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-teal-500' : 'bg-rose-500'}`} />
            {product.stock > 0 ? `In Stock (${product.stock} available)` : 'Out of Stock'}
          </div>

          {/* Qty */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
              <button onClick={() => setQty(q => Math.max(1, q - 1))} className="px-4 py-2.5 hover:bg-slate-100 transition-colors">
                <Minus size={16} />
              </button>
              <span className="px-5 py-2.5 font-semibold text-slate-800 min-w-[3rem] text-center">{qty}</span>
              <button onClick={() => setQty(q => Math.min(product.stock, q + 1))} className="px-4 py-2.5 hover:bg-slate-100 transition-colors">
                <Plus size={16} />
              </button>
            </div>
            <span className="text-sm text-slate-500">Total: <strong>₹{(product.price * qty).toLocaleString()}</strong></span>
          </div>

          {/* Bulk Pricing */}
          {product.bulkPricing && product.bulkPricing.length > 0 && (
            <div className="mb-6">
              <BulkPricingDisplay bulkPricing={product.bulkPricing} basePrice={product.price} currentQty={qty} />
            </div>
          )}

          <div className="flex gap-3 mb-6">
            <button onClick={handleAddToCart} disabled={product.stock === 0}
              className="btn-primary flex items-center gap-2 flex-1 justify-center disabled:opacity-50">
              {added ? <><Check size={18} /> Added!</> : <><ShoppingCart size={18} /> Add to Cart</>}
            </button>
            <button onClick={() => { toggleWishlist(id); toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!'); }}
              className={`p-3 rounded-xl border-2 transition-colors ${isWishlisted ? 'border-rose-300 bg-rose-50 text-rose-500' : 'border-slate-200 hover:border-rose-300 text-slate-500'}`}>
              <Heart size={20} className={isWishlisted ? 'fill-rose-500' : ''} />
            </button>
          </div>

          {/* Assurances */}
          <div className="border border-slate-100 rounded-2xl p-4 space-y-3">
            {[
              { icon: Truck, text: 'Free delivery on orders above ₹2,000' },
              { icon: Shield, text: '100% genuine products guaranteed' },
              { icon: Check, text: 'Easy 7-day return & replacement' },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 text-sm text-slate-600">
                <Icon size={16} className="text-teal-500 shrink-0" />
                {text}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card mb-12">
        <div className="flex border-b border-slate-100">
          {['description', 'specifications', 'reviews', 'questions'].map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-6 py-4 text-sm font-medium capitalize transition-colors ${tab === t ? 'text-sky-600 border-b-2 border-sky-600' : 'text-slate-500 hover:text-slate-700'}`}>
              {t}
            </button>
          ))}
        </div>
        <div className="p-6">
          {tab === 'description' && (
            <p className="text-slate-600 leading-relaxed">{product.description}</p>
          )}
          {tab === 'specifications' && (
            <div className="grid grid-cols-2 gap-4">
              {Object.entries(product.specs || {}).map(([key, val]) => (
                <div key={key} className="flex gap-3 p-3 bg-slate-50 rounded-xl">
                  <span className="text-sm font-medium text-slate-600 capitalize min-w-[100px]">{key.replace(/_/g, ' ')}</span>
                  <span className="text-sm text-slate-800 font-semibold">{val}</span>
                </div>
              ))}
            </div>
          )}
          {tab === 'reviews' && (
            <ProductReviews productId={product._id || product.id} />
          )}
          {tab === 'questions' && (
            <ProductQA productId={product._id || product.id} />
          )}
        </div>
      </div>

      {/* Frequently Bought Together */}
      <ProductCarousel title="Frequently Bought Together" icon={Users} products={boughtTogether} />

      {/* Related */}
      {related.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold text-slate-800 mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>
      )}

      {/* Recently Viewed */}
      <ProductCarousel title="Recently Viewed" icon={Clock} products={recentlyViewed} />
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2, Loader } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { wishlistService } from '../../services/index.js';
import toast from 'react-hot-toast';

export default function WishlistPage() {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [wishlist, setWishlist] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) fetchWishlist();
    else setLoading(false);
  }, [user]);

  const fetchWishlist = async () => {
    try {
      const data = await wishlistService.getWishlist();
      setWishlist(data.wishlist?.products || data.data?.wishlist?.products || []);
    } catch {
      setWishlist([]);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = async (productId) => {
    try {
      await wishlistService.removeFromWishlist(productId);
      setWishlist(prev => prev.filter(p => (p._id || p.id) !== productId));
      toast.success('Removed from wishlist');
    } catch {
      toast.error('Failed to remove');
    }
  };

  const handleClear = async () => {
    try {
      await wishlistService.clearWishlist();
      setWishlist([]);
      toast.success('Wishlist cleared');
    } catch {
      toast.error('Failed to clear wishlist');
    }
  };

  const handleAddToCart = (product) => {
    addToCart({
      id: product._id || product.id,
      _id: product._id || product.id,
      name: product.name,
      price: product.price,
      image: product.image || product.images?.[0],
      brand: product.brand,
      stock: product.stock,
      bulkPricing: product.bulkPricing || [],
    });
    toast.success('Added to cart!');
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader size={32} className="animate-spin text-sky-500" />
    </div>
  );

  if (!user) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-7xl mb-6">🔒</div>
      <h2 className="text-3xl font-bold text-slate-800 mb-3">Login Required</h2>
      <p className="text-slate-500 mb-8">Please login to view your wishlist</p>
      <Link to="/login" className="btn-primary inline-flex">Login</Link>
    </div>
  );

  if (wishlist.length === 0) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="text-7xl mb-6">💙</div>
      <h2 className="text-3xl font-bold text-slate-800 mb-3">Your wishlist is empty</h2>
      <p className="text-slate-500 mb-8">Save products you love to buy later</p>
      <Link to="/products" className="btn-primary inline-flex">Browse Products</Link>
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-800">My Wishlist ({wishlist.length})</h1>
        <button onClick={handleClear} className="text-sm text-rose-500 hover:underline">Clear All</button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {wishlist.map(product => {
          const id = product._id || product.id;
          const image = product.image || product.images?.[0] || '';
          return (
            <div key={id} className="card flex flex-col group hover:shadow-lg transition-all duration-300">
              <div className="relative overflow-hidden aspect-square bg-slate-50">
                <Link to={`/products/${id}`}>
                  <img src={image} alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&q=80'; }} />
                </Link>
                <button onClick={() => handleRemove(id)}
                  className="absolute top-2 right-2 w-8 h-8 bg-white rounded-full flex items-center justify-center shadow hover:bg-rose-50 transition-colors">
                  <Heart size={15} className="fill-rose-500 text-rose-500" />
                </button>
              </div>
              <div className="p-3 flex flex-col flex-1">
                <div className="text-xs text-sky-600 mb-1">{product.brand}</div>
                <Link to={`/products/${id}`} className="text-sm font-medium text-slate-800 hover:text-sky-600 mb-2 line-clamp-2 flex-1">{product.name}</Link>
                <div className="flex items-center gap-2 mb-3">
                  <span className="font-bold text-slate-800">₹{product.price?.toLocaleString()}</span>
                  {product.mrp > product.price && (
                    <span className="text-xs text-slate-400 line-through">₹{product.mrp?.toLocaleString()}</span>
                  )}
                  {product.discount > 0 && (
                    <span className="text-xs text-teal-600 font-semibold">{product.discount}% off</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => handleAddToCart(product)}
                    disabled={product.stock === 0}
                    className="flex-1 btn-primary text-xs py-2 flex items-center justify-center gap-1 disabled:opacity-50">
                    <ShoppingCart size={13} />
                    {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
                  </button>
                  <button onClick={() => handleRemove(id)}
                    className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors">
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

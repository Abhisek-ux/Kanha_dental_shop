import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Star, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useStore } from '../context/StoreContext';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { toggleWishlist, wishlist } = useStore();
  const { user } = useAuth();
  const isWishlisted = wishlist.includes(product._id || product.id);

  const handleWishlist = (e) => {
    e.preventDefault();
    toggleWishlist(product._id || product.id);
    toast.success(isWishlisted ? 'Removed from wishlist' : 'Added to wishlist!');
  };

  const handleAddToCart = (e) => {
    e.preventDefault();
    addToCart(product);
  };

  return (
    <Link to={`/products/${product._id || product.id}`} className="product-card card group flex flex-col hover:shadow-lg transition-all duration-300 hover:-translate-y-1 relative">
      {/* Image */}
      <div className="relative overflow-hidden bg-slate-50 aspect-square">
        <img src={product.image} alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={e => { e.target.src = 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&q=80'; }}
        />
        
        {/* Badges */}
        <div className="absolute top-2 left-2 flex flex-col gap-1">
          {product.discount > 0 && (
            <span className="badge bg-rose-500 text-white">{product.discount}% OFF</span>
          )}
          {product.tags?.includes('bestseller') && (
            <span className="badge bg-amber-400 text-white">Bestseller</span>
          )}
          {product.tags?.includes('new') && (
            <span className="badge bg-sky-500 text-white">New</span>
          )}
        </div>

        {/* Wishlist */}
        <button onClick={handleWishlist}
          className="absolute top-2 right-2 w-8 h-8 bg-white/90 backdrop-blur rounded-full flex items-center justify-center shadow-sm hover:scale-110 transition-transform">
          <Heart size={15} className={isWishlisted ? 'fill-rose-500 text-rose-500' : 'text-slate-400'} />
        </button>

        {/* Quick add overlay */}
        <div className="product-overlay absolute inset-x-0 bottom-0 opacity-0 transition-all duration-300 p-3">
          <button onClick={handleAddToCart}
            className="w-full bg-sky-600 hover:bg-sky-700 text-white py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-colors">
            <ShoppingCart size={15} /> Add to Cart
          </button>
        </div>

        {/* Stock warning */}
        {product.stock <= 10 && product.stock > 0 && (
          <div className="absolute bottom-2 left-2 right-2">
            <div className="bg-amber-500 text-white text-xs px-2 py-1 rounded-md text-center">
              Only {product.stock} left!
            </div>
          </div>
        )}
      </div>

      {/* Details */}
      <div className="p-3 flex flex-col flex-1">
        <div className="text-xs text-sky-600 font-medium mb-1">{product.brand}</div>
        <h3 className="text-sm font-medium text-slate-800 mb-2 line-clamp-2 flex-1">{product.name}</h3>
        
        {/* Rating */}
        <div className="flex items-center gap-1.5 mb-2">
          <div className="flex items-center gap-0.5">
            {[...Array(5)].map((_, i) => (
              <Star key={i} size={11} className={i < Math.floor(product.rating) ? 'fill-amber-400 text-amber-400' : 'text-slate-200 fill-slate-200'} />
            ))}
          </div>
          <span className="text-xs text-slate-500">({product.reviews})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2">
          <span className="text-lg font-bold text-slate-900">₹{product.price.toLocaleString()}</span>
          {product.mrp > product.price && (
            <span className="text-xs text-slate-400 line-through">₹{product.mrp.toLocaleString()}</span>
          )}
        </div>

        {/* Add to cart button (always visible) */}
        <button onClick={handleAddToCart}
          className="mt-3 w-full bg-slate-100 hover:bg-sky-600 hover:text-white text-slate-700 py-2 rounded-lg text-sm font-medium flex items-center justify-center gap-2 transition-all duration-200 group-hover:bg-sky-600 group-hover:text-white">
          <ShoppingCart size={14} /> Add to Cart
        </button>
      </div>
    </Link>
  );
}

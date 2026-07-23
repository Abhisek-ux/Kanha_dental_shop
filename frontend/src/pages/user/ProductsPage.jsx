import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import { categories } from '../../data/mockData';
import { useStore } from '../../context/StoreContext';
import { useSEO } from '../../hooks/useSEO.js';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { products } = useStore();
  const [priceRange, setPriceRange] = useState([0, 100000]);
  const [sortBy, setSortBy] = useState('featured');
  const [showFilters, setShowFilters] = useState(false);
  const [selectedBrands, setSelectedBrands] = useState([]);

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const tag = searchParams.get('tag') || '';

  const categoryName = categories.find(c => c.id === category)?.name;
  useSEO({
    title: search ? `Search results for "${search}"` : categoryName || 'All Products',
    description: search
      ? `Browse dental products matching "${search}" at Kanha Dental Shop.`
      : categoryName
        ? `Shop ${categoryName} online — genuine dental supplies at Kanha Dental Shop.`
        : 'Browse our full catalog of dental supplies — handpieces, materials, orthodontic supplies, and more.',
  });

  const brands = [...new Set(products.map(p => p.brand))];

  const filtered = useMemo(() => {
    let list = products;
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p =>
        p.name.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q) ||
        p.tags?.some(t => t.toLowerCase().includes(q))
      );
    }
    if (category) list = list.filter(p => p.category === category);
    if (tag) list = list.filter(p => p.tags?.includes(tag));
    if (selectedBrands.length) list = list.filter(p => selectedBrands.includes(p.brand));
    list = list.filter(p => p.price >= priceRange[0] && p.price <= priceRange[1]);
    switch (sortBy) {
      case 'price-asc': return [...list].sort((a, b) => a.price - b.price);
      case 'price-desc': return [...list].sort((a, b) => b.price - a.price);
      case 'rating': return [...list].sort((a, b) => b.rating - a.rating);
      case 'discount': return [...list].sort((a, b) => b.discount - a.discount);
      default: return list;
    }
  }, [products, search, category, tag, selectedBrands, priceRange, sortBy]);

  const toggleBrand = (brand) => {
    setSelectedBrands(prev => prev.includes(brand) ? prev.filter(b => b !== brand) : [...prev, brand]);
  };

  const clearFilters = () => {
    setPriceRange([0, 100000]);
    setSelectedBrands([]);
    setSearchParams({});
  };

  const activeFiltersCount = (category ? 1 : 0) + selectedBrands.length + (search ? 1 : 0);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-800">
            {category ? categories.find(c => c.id === category)?.name || 'Products' : search ? `Results for "${search}"` : 'All Products'}
          </h1>
          <p className="text-slate-500 text-sm mt-1">{filtered.length} products found</p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 border border-slate-200 rounded-xl px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
            <SlidersHorizontal size={16} /> Filters
            {activeFiltersCount > 0 && <span className="bg-sky-600 text-white w-5 h-5 rounded-full text-xs flex items-center justify-center">{activeFiltersCount}</span>}
          </button>
          <select value={sortBy} onChange={e => setSortBy(e.target.value)}
            className="border border-slate-200 rounded-xl px-3 py-2 text-sm text-slate-700 outline-none bg-white focus:border-sky-400">
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="rating">Top Rated</option>
            <option value="discount">Best Discount</option>
          </select>
        </div>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Filters */}
        {showFilters && (
          <aside className="w-60 shrink-0">
            <div className="card p-5 sticky top-24">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-800">Filters</h3>
                <button onClick={clearFilters} className="text-xs text-sky-600 hover:text-sky-700">Clear All</button>
              </div>

              {/* Categories */}
              <div className="mb-5">
                <h4 className="text-sm font-medium text-slate-700 mb-3">Category</h4>
                <div className="space-y-2">
                  {categories.map(cat => (
                    <label key={cat.id} className="flex items-center gap-2 cursor-pointer group">
                      <input type="radio" name="category" checked={category === cat.id}
                        onChange={() => setSearchParams({ category: cat.id })}
                        className="text-sky-600" />
                      <span className="text-sm text-slate-600 group-hover:text-slate-800">{cat.icon} {cat.name}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Brands */}
              <div className="mb-5">
                <h4 className="text-sm font-medium text-slate-700 mb-3">Brand</h4>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {brands.map(brand => (
                    <label key={brand} className="flex items-center gap-2 cursor-pointer group">
                      <input type="checkbox" checked={selectedBrands.includes(brand)}
                        onChange={() => toggleBrand(brand)} className="rounded text-sky-600" />
                      <span className="text-sm text-slate-600 group-hover:text-slate-800">{brand}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price */}
              <div>
                <h4 className="text-sm font-medium text-slate-700 mb-3">Price Range</h4>
                <div className="flex items-center gap-2 text-xs text-slate-500 mb-2">
                  <span>₹{priceRange[0].toLocaleString()}</span>
                  <span className="flex-1 text-center">—</span>
                  <span>₹{priceRange[1].toLocaleString()}</span>
                </div>
                <input type="range" min="0" max="100000" step="1000"
                  value={priceRange[1]} onChange={e => setPriceRange([priceRange[0], +e.target.value])}
                  className="w-full accent-sky-600" />
                <div className="grid grid-cols-2 gap-2 mt-2">
                  {[[0, 1000], [1000, 5000], [5000, 20000], [20000, 100000]].map(([min, max]) => (
                    <button key={`${min}-${max}`} onClick={() => setPriceRange([min, max])}
                      className="text-xs border border-slate-200 rounded-lg px-2 py-1.5 hover:border-sky-400 hover:text-sky-600 transition-colors">
                      ₹{min/1000 > 0 ? `${min/1000}k` : '0'}-{max >= 100000 ? '1L+' : `₹${max/1000}k`}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>
        )}

        {/* Products Grid */}
        <div className="flex-1">
          {filtered.length === 0 ? (
            <div className="text-center py-16">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="font-display text-xl font-bold text-slate-800 mb-2">No products found</h3>
              <p className="text-slate-500">Try adjusting your filters or search terms</p>
              <button onClick={clearFilters} className="btn-primary mt-4">Clear Filters</button>
            </div>
          ) : (
            <div className={`grid gap-4 ${showFilters ? 'grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'}`}>
              {filtered.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

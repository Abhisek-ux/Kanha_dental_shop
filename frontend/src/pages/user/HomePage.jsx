import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, TrendingUp, Shield, Truck, Award, Star, ArrowRight, Clock } from 'lucide-react';
import ProductCard from '../../components/ProductCard';
import ProductCarousel from '../../components/ProductCarousel.jsx';
import { banners, categories } from '../../data/mockData';
import { useStore } from '../../context/StoreContext';
import { getRecentlyViewedIds } from '../../utils/recentlyViewed.js';
import { useSEO } from '../../hooks/useSEO.js';

export default function HomePage() {
  useSEO({});
  const { products } = useStore();
  const [slide, setSlide] = useState(0);
  const recentlyViewed = getRecentlyViewedIds()
    .map(id => products.find(p => (p._id || p.id) === id))
    .filter(Boolean)
    .slice(0, 8);

  useEffect(() => {
    const t = setInterval(() => setSlide(s => (s + 1) % banners.length), 4000);
    return () => clearInterval(t);
  }, []);

  const featured = products.filter(p => p.tags?.includes('bestseller')).slice(0, 4);
  const newArrivals = products.filter(p => p.tags?.includes('new')).slice(0, 4);

  return (
    <div className="page-enter">
      {/* Hero Banner */}
      <div className="relative overflow-hidden h-72 md:h-96">
        {banners.map((b, i) => (
          <div key={b.id} className={`absolute inset-0 transition-opacity duration-700 bg-gradient-to-r ${b.bg} ${i === slide ? 'opacity-100' : 'opacity-0'}`}>
            <div className="max-w-7xl mx-auto px-6 h-full flex items-center">
              <div className="text-white max-w-lg">
                <div className="text-xs font-semibold uppercase tracking-widest bg-white/20 inline-block px-3 py-1 rounded-full mb-4">
                  🦷 Premium Dental Supplies
                </div>
                <h1 className="font-display text-4xl md:text-5xl font-bold mb-3 leading-tight">{b.title}</h1>
                <p className="text-white/80 mb-6 text-lg">{b.subtitle}</p>
                <Link to={`/products?category=${b.category}`}
                  className="inline-flex items-center gap-2 bg-white text-sky-700 font-semibold px-6 py-3 rounded-xl hover:bg-sky-50 transition-colors shadow-lg">
                  {b.cta} <ArrowRight size={18} />
                </Link>
              </div>
            </div>
          </div>
        ))}
        {/* Controls */}
        <button onClick={() => setSlide(s => (s - 1 + banners.length) % banners.length)}
          className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
          <ChevronLeft size={20} />
        </button>
        <button onClick={() => setSlide(s => (s + 1) % banners.length)}
          className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white/20 backdrop-blur hover:bg-white/30 rounded-full flex items-center justify-center text-white transition-colors">
          <ChevronRight size={20} />
        </button>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
          {banners.map((_, i) => (
            <button key={i} onClick={() => setSlide(i)}
              className={`h-2 rounded-full transition-all ${i === slide ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />
          ))}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Features */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[
            { icon: Truck, title: 'Free Shipping', sub: 'On orders ₹2,000+', iconBg: 'bg-sky-100', iconText: 'text-sky-600' },
            { icon: Shield, title: '100% Genuine', sub: 'Authenticated products', iconBg: 'bg-teal-100', iconText: 'text-teal-600' },
            { icon: Award, title: 'Top Brands', sub: 'NSK, 3M, Dentsply & more', iconBg: 'bg-violet-100', iconText: 'text-violet-600' },
            { icon: TrendingUp, title: 'Best Prices', sub: 'Competitive rates guaranteed', iconBg: 'bg-amber-100', iconText: 'text-amber-600' },
          ].map(({ icon: Icon, title, sub, iconBg, iconText }) => (
            <div key={title} className="card p-4 flex items-center gap-3">
              <div className={`w-11 h-11 ${iconBg} rounded-xl flex items-center justify-center shrink-0`}>
                <Icon size={20} className={iconText} />
              </div>
              <div>
                <div className="text-sm font-semibold text-slate-800">{title}</div>
                <div className="text-xs text-slate-500">{sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Categories */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold text-slate-800">Shop by Category</h2>
            <Link to="/products" className="text-sm text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-10 gap-3">
            {categories.map(cat => (
              <Link key={cat.id} to={`/products?category=${cat.id}`}
                className="card p-3 flex flex-col items-center gap-2 hover:shadow-md hover:-translate-y-1 transition-all duration-200 text-center group">
                <div className="text-2xl group-hover:scale-110 transition-transform">{cat.icon}</div>
                <div className="text-xs font-medium text-slate-700 leading-tight">{cat.name.split(' ')[0]}</div>
              </Link>
            ))}
          </div>
        </section>

        {/* Recently Viewed */}
        {recentlyViewed.length > 0 && (
          <ProductCarousel title="Recently Viewed" icon={Clock} products={recentlyViewed} />
        )}

        {/* Bestsellers */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-800">Bestsellers</h2>
              <p className="text-slate-500 text-sm">Our most loved products</p>
            </div>
            <Link to="/products?tag=bestseller" className="text-sm text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {featured.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        {/* Banner CTA */}
        <div className="rounded-3xl bg-gradient-to-r from-slate-800 to-slate-900 p-8 mb-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-white text-center md:text-left">
            <h2 className="font-display text-2xl font-bold mb-2">Professional Grade Equipment</h2>
            <p className="text-slate-400">Autoclave, X-Ray, Handpieces — everything for your clinic</p>
          </div>
          <Link to="/products?category=sterilization"
            className="bg-gradient-to-r from-sky-500 to-teal-500 text-white px-8 py-3 rounded-xl font-semibold hover:from-sky-600 hover:to-teal-600 transition-all shadow-lg whitespace-nowrap flex items-center gap-2">
            Explore Equipment <ArrowRight size={18} />
          </Link>
        </div>

        {/* New Arrivals */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-800">New Arrivals</h2>
              <p className="text-slate-500 text-sm">Fresh additions to our catalog</p>
            </div>
            <Link to="/products?tag=new" className="text-sm text-sky-600 hover:text-sky-700 font-medium flex items-center gap-1">
              View All <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {newArrivals.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        </section>

        {/* Brand logos */}
        <section className="mb-8">
          <h2 className="font-display text-2xl font-bold text-slate-800 text-center mb-8">Top Brands We Carry</h2>
          <div className="flex flex-wrap justify-center gap-6">
            {['NSK', '3M', 'Dentsply', 'GC', 'Hu-Friedy', 'Ormco', 'Carestream', 'Melag', 'Opalescence', 'VALO'].map(b => (
              <div key={b} className="card px-6 py-3 text-slate-600 font-semibold text-sm hover:text-sky-600 transition-colors hover:shadow-md">
                {b}
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section>
          <h2 className="font-display text-2xl font-bold text-slate-800 text-center mb-8">What Dentists Say</h2>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { name: 'Dr. Ramesh Nair', clinic: 'Smile Dental, Cuttack', text: 'Best place for genuine dental supplies. Fast delivery and great prices.', rating: 5 },
              { name: 'Dr. Priya Mohapatra', clinic: 'Pearl Clinic, Bhubaneswar', text: 'NSK handpieces at unbeatable prices. Always order from Kanha Dental.', rating: 5 },
              { name: 'Dr. Suresh Panda', clinic: 'Oral Care, Rourkela', text: 'Excellent customer support and product quality. Highly recommended!', rating: 5 },
            ].map(({ name, clinic, text, rating }) => (
              <div key={name} className="card p-6">
                <div className="flex gap-0.5 mb-3">
                  {[...Array(rating)].map((_, i) => <Star key={i} size={14} className="fill-amber-400 text-amber-400" />)}
                </div>
                <p className="text-slate-600 text-sm mb-4 italic">"{text}"</p>
                <div className="text-sm font-semibold text-slate-800">{name}</div>
                <div className="text-xs text-slate-500">{clinic}</div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

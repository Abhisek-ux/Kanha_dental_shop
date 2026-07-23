import ProductCard from './ProductCard.jsx';

export default function ProductCarousel({ title, icon: Icon, products }) {
  if (!products || products.length === 0) return null;

  return (
    <div className="mb-12">
      <h2 className="font-display text-xl font-bold text-slate-800 mb-4 flex items-center gap-2">
        {Icon && <Icon size={20} className="text-sky-600" />} {title}
      </h2>
      <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
        {products.map(p => (
          <div key={p._id || p.id} className="w-48 shrink-0">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </div>
  );
}

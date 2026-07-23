import { TrendingDown, Package } from 'lucide-react';

export default function BulkPricingDisplay({ bulkPricing, basePrice, currentQty = 1 }) {
  if (!bulkPricing || bulkPricing.length === 0) return null;

  const sorted = [...bulkPricing].sort((a, b) => a.minQty - b.minQty);
  
  // Find active tier for current quantity
  const activeTier = sorted.find(t => currentQty >= t.minQty && (!t.maxQty || currentQty <= t.maxQty));

  return (
    <div className="card p-4 border-2 border-teal-200 bg-teal-50">
      <div className="flex items-center gap-2 mb-3">
        <Package size={16} className="text-teal-600" />
        <h3 className="font-semibold text-teal-800 text-sm">Bulk Pricing — Save More on Larger Orders!</h3>
      </div>
      <div className="space-y-2">
        {sorted.map((tier, i) => {
          const isActive = activeTier && tier.minQty === activeTier.minQty;
          return (
            <div key={i} className={`flex items-center justify-between p-2.5 rounded-lg transition-all ${
              isActive ? 'bg-teal-600 text-white shadow' : 'bg-white border border-teal-100'
            }`}>
              <div className="flex items-center gap-2">
                <div className={`text-xs font-medium ${isActive ? 'text-teal-100' : 'text-slate-600'}`}>
                  {tier.minQty}{tier.maxQty ? `-${tier.maxQty}` : '+'} units
                </div>
                {tier.discount > 0 && (
                  <span className={`badge text-xs flex items-center gap-0.5 ${
                    isActive ? 'bg-white/20 text-white' : 'bg-rose-100 text-rose-600'
                  }`}>
                    <TrendingDown size={10} />{tier.discount}% OFF
                  </span>
                )}
              </div>
              <div className={`font-bold text-sm ${isActive ? 'text-white' : 'text-teal-700'}`}>
                ₹{tier.price.toLocaleString()} <span className="text-xs font-normal opacity-70">/ unit</span>
              </div>
            </div>
          );
        })}
      </div>
      {activeTier && (
        <div className="mt-3 p-2 bg-white rounded-lg border border-teal-200 text-xs text-center text-teal-700">
          ✓ Current order: <strong>{currentQty} units</strong> at <strong>₹{activeTier.price.toLocaleString()}/unit</strong>
          {activeTier.discount > 0 && <span className="text-teal-600"> — You save {activeTier.discount}%!</span>}
        </div>
      )}
    </div>
  );
}

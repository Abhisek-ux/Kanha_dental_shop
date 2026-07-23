export default function ShippingPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl font-bold text-slate-800 mb-8">Shipping Policy</h1>
      <div className="space-y-6 text-slate-600 leading-relaxed text-sm">
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">Shipping Charges</h2>
          <p>Orders above ₹2,000 ship free. Orders below that threshold carry a flat ₹150 shipping charge, calculated automatically at checkout.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">Processing Time</h2>
          <p>Orders are typically processed and dispatched within 1–2 business days of confirmation.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">Delivery Timelines</h2>
          <p>Delivery generally takes 3–7 business days depending on your location, with real-time status updates visible on your Orders page.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">Order Tracking</h2>
          <p>You'll receive status updates as your order moves from Processing → Confirmed → Shipped → Out for Delivery → Delivered, viewable anytime from your account.</p>
        </section>
      </div>
    </div>
  );
}

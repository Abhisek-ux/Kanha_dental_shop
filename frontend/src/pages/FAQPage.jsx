const faqs = [
  { q: 'What is the minimum order value for free shipping?', a: 'Orders above ₹2,000 qualify for free shipping. Orders below that have a flat ₹150 shipping charge.' },
  { q: 'Can I cancel my order?', a: 'Yes — orders can be cancelled from the Orders page while still in "Processing" or "Confirmed" status. Once shipped, please contact support instead.' },
  { q: 'Do you offer bulk pricing for clinics?', a: 'Yes, many products have tiered bulk pricing that applies automatically once you reach the listed quantity threshold.' },
  { q: 'How long does delivery take?', a: 'Most orders are dispatched within 1–2 business days. Delivery timelines after that depend on your location.' },
  { q: 'What payment methods do you accept?', a: 'We accept UPI, cards, and net banking via Razorpay, as well as Cash on Delivery for eligible orders.' },
  { q: 'How do I track my order?', a: 'Once logged in, visit the Orders page to see live status updates for every order you\'ve placed.' },
];

export default function FAQPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl font-bold text-slate-800 mb-8">Frequently Asked Questions</h1>
      <div className="space-y-4">
        {faqs.map((f, i) => (
          <div key={i} className="card p-5">
            <h3 className="font-semibold text-slate-800 mb-1.5">{f.q}</h3>
            <p className="text-sm text-slate-500 leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function TermsOfServicePage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl font-bold text-slate-800 mb-2">Terms of Service</h1>
      <p className="text-sm text-slate-400 mb-8">Last updated: July 2026</p>

      <div className="space-y-6 text-slate-600 leading-relaxed text-sm">
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">1. Acceptance of Terms</h2>
          <p>By creating an account or placing an order on Kanha Dental Shop, you agree to these terms of service.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">2. Products & Pricing</h2>
          <p>Prices are listed in Indian Rupees (₹) and are subject to change without notice. Bulk pricing tiers apply automatically at checkout based on quantity ordered.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">3. Orders & Payment</h2>
          <p>Orders are confirmed once payment is received (or, for Cash on Delivery, once placed). We reserve the right to cancel orders in case of pricing errors or stock unavailability, in which case a full refund will be issued.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">4. Cancellations</h2>
          <p>Orders can be cancelled by the customer while still in "Processing" or "Confirmed" status. Once an order has shipped, it can no longer be cancelled through the website — please contact support instead.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">5. Shipping & Delivery</h2>
          <p>We aim to dispatch orders within 1–2 business days. Delivery timelines vary by location. Shipping is free on orders above ₹2,000.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">6. Limitation of Liability</h2>
          <p>Kanha Dental Shop is not liable for indirect or consequential damages arising from the use of products purchased through this platform. Products should be used in accordance with manufacturer instructions.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">7. Contact</h2>
          <p>For questions about these terms, contact support@kanhadental.com.</p>
        </section>
      </div>
    </div>
  );
}

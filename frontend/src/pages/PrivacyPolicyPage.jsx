export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl font-bold text-slate-800 mb-2">Privacy Policy</h1>
      <p className="text-sm text-slate-400 mb-8">Last updated: July 2026</p>

      <div className="space-y-6 text-slate-600 leading-relaxed text-sm">
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">1. Information We Collect</h2>
          <p>When you create an account or place an order, we collect your name, email address, phone number, and delivery address. Payment details are processed securely through Razorpay and are never stored on our servers.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">2. How We Use Your Information</h2>
          <p>We use your information to process orders, send order and delivery updates, provide customer support, and — if you've subscribed — send occasional newsletters about new products and offers. You can unsubscribe from marketing emails at any time.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">3. Data Sharing</h2>
          <p>We do not sell your personal data. Information is shared only with services required to fulfil your order — payment processing, and courier partners for delivery.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">4. Data Security</h2>
          <p>Passwords are encrypted and never stored in plain text. We use industry-standard security practices to protect your account and order information.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">5. Your Rights</h2>
          <p>You can view and update your profile information at any time from your account settings, or contact us at support@kanhadental.com to request account deletion.</p>
        </section>
        <section>
          <h2 className="font-semibold text-slate-800 mb-2">6. Contact</h2>
          <p>Questions about this policy can be directed to support@kanhadental.com.</p>
        </section>
      </div>
    </div>
  );
}

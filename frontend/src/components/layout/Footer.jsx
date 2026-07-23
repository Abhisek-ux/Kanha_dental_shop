import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Phone, Mail, MapPin, Facebook, Instagram, Twitter, Youtube } from 'lucide-react';
import { newsletterService } from '../../services/index.js';
import toast from 'react-hot-toast';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);

  const handleSubscribe = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribing(true);
    try {
      const res = await newsletterService.subscribe(email.trim());
      toast.success(res.message || 'Subscribed!');
      setEmail('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not subscribe. Please try again.');
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <footer className="bg-slate-900 text-slate-300 mt-16">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-sky-500 to-teal-500 rounded-xl flex items-center justify-center">
                <span className="text-xl">🦷</span>
              </div>
              <div>
                <div className="font-display font-bold text-white text-lg">Kanha Dental</div>
                <div className="text-xs text-teal-400">Your Dental Supply Partner</div>
              </div>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed mb-4">
              Premium dental supplies at competitive prices. Serving dentists and dental clinics across India since 2015.
            </p>
            <div className="flex gap-3">
              {[Facebook, Instagram, Twitter, Youtube].map((Icon, i) => (
                <a key={i} href="#" onClick={e => e.preventDefault()} className="w-9 h-9 bg-slate-800 hover:bg-sky-600 rounded-lg flex items-center justify-center transition-colors">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-sm">
              {[
                ['/', 'Home'],
                ['/products', 'All Products'],
                ['/products?category=handpieces', 'Handpieces'],
                ['/products?category=materials', 'Dental Materials'],
                ['/products?category=ortho', 'Orthodontics'],
                ['/products?category=sterilization', 'Sterilization'],
              ].map(([href, label]) => (
                <li key={href}>
                  <Link to={href} className="hover:text-teal-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h4 className="text-white font-semibold mb-4">Customer Support</h4>
            <ul className="space-y-2 text-sm">
              {[
                ['/orders', 'Track Your Order'],
                ['/return-policy', 'Return Policy'],
                ['/shipping-policy', 'Shipping Policy'],
                ['/faq', 'FAQs'],
                ['/about', 'About Us'],
                ['/contact', 'Contact Us'],
              ].map(([href, label]) => (
                <li key={label}>
                  <Link to={href} className="hover:text-teal-400 transition-colors">{label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3 text-sm">
              <div className="flex gap-3">
                <MapPin size={16} className="text-teal-400 shrink-0 mt-0.5" />
                <span>123 Dental Market, Cuttack, Odisha - 753001</span>
              </div>
              <div className="flex gap-3">
                <Phone size={16} className="text-teal-400 shrink-0" />
                <div>
                  <div>+91 98765 43210</div>
                  <div className="text-xs text-slate-500">Mon–Sat, 9AM–6PM</div>
                </div>
              </div>
              <div className="flex gap-3">
                <Mail size={16} className="text-teal-400 shrink-0" />
                <span>support@kanhadental.com</span>
              </div>
            </div>

            <div className="mt-6">
              <div className="text-sm text-white font-medium mb-2">Newsletter</div>
              <form onSubmit={handleSubscribe} className="flex overflow-hidden rounded-lg border border-slate-700">
                <input
                  type="email"
                  placeholder="Your email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="flex-1 bg-slate-800 px-3 py-2 text-sm outline-none placeholder-slate-500"
                />
                <button type="submit" disabled={subscribing} className="bg-sky-600 hover:bg-sky-700 text-white px-4 py-2 text-sm transition-colors disabled:opacity-60">
                  {subscribing ? '...' : 'Subscribe'}
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4">
        <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center justify-between gap-2 text-sm text-slate-500">
          <div>© 2024 Kanha Dental Shop. All rights reserved.</div>
          <div className="flex gap-4">
            <Link to="/privacy-policy" className="hover:text-slate-300">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-slate-300">Terms of Service</Link>
            <span>GST: 21XXXXX1234X1ZX</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

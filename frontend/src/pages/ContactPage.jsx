import { Phone, Mail, MapPin, Clock } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';

export default function ContactPage() {
  useSEO({
    title: 'Contact Us',
    description: 'Get in touch with Kanha Dental Shop for orders, product questions, or support.',
  });
  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl font-bold text-slate-800 mb-2">Contact Us</h1>
      <p className="text-slate-500 mb-8">We're here to help with orders, products, or anything else.</p>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="card p-5 flex gap-4">
          <MapPin className="text-sky-600 shrink-0" size={22} />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Address</h3>
            <p className="text-sm text-slate-500">123 Dental Market, Cuttack, Odisha - 753001</p>
          </div>
        </div>
        <div className="card p-5 flex gap-4">
          <Phone className="text-sky-600 shrink-0" size={22} />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Phone</h3>
            <p className="text-sm text-slate-500">+91 98765 43210</p>
          </div>
        </div>
        <div className="card p-5 flex gap-4">
          <Mail className="text-sky-600 shrink-0" size={22} />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Email</h3>
            <p className="text-sm text-slate-500">support@kanhadental.com</p>
          </div>
        </div>
        <div className="card p-5 flex gap-4">
          <Clock className="text-sky-600 shrink-0" size={22} />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Hours</h3>
            <p className="text-sm text-slate-500">Mon–Sat, 9AM–6PM</p>
          </div>
        </div>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { ShieldCheck, Truck, Users, Award } from 'lucide-react';
import { useSEO } from '../hooks/useSEO.js';

export default function AboutPage() {
  useSEO({
    title: 'About Us',
    description: 'Kanha Dental Shop has supplied genuine dental equipment and materials to practices across India since 2015.',
  });
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="font-display text-3xl font-bold text-slate-800 mb-3">About Kanha Dental Shop</h1>
      <p className="text-slate-600 leading-relaxed mb-8">
        Kanha Dental Shop has been supplying dental practices across India since 2015. What started as a small
        counter in Cuttack, Odisha has grown into a trusted supply partner for dentists, clinics, and dental
        colleges — offering handpieces, restorative materials, orthodontic supplies, and sterilization equipment
        at fair, transparent prices.
      </p>

      <div className="grid sm:grid-cols-2 gap-6 mb-10">
        <div className="card p-5 flex gap-4">
          <ShieldCheck className="text-sky-600 shrink-0" size={28} />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Genuine Products</h3>
            <p className="text-sm text-slate-500">Every item is sourced directly from authorized distributors and manufacturers.</p>
          </div>
        </div>
        <div className="card p-5 flex gap-4">
          <Truck className="text-sky-600 shrink-0" size={28} />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Reliable Delivery</h3>
            <p className="text-sm text-slate-500">Free shipping on orders above ₹2,000, with real-time order tracking.</p>
          </div>
        </div>
        <div className="card p-5 flex gap-4">
          <Users className="text-sky-600 shrink-0" size={28} />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Built for Practices</h3>
            <p className="text-sm text-slate-500">Bulk pricing tiers designed for clinics ordering in volume.</p>
          </div>
        </div>
        <div className="card p-5 flex gap-4">
          <Award className="text-sky-600 shrink-0" size={28} />
          <div>
            <h3 className="font-semibold text-slate-800 mb-1">Dedicated Support</h3>
            <p className="text-sm text-slate-500">Our team is available Mon–Sat, 9AM–6PM to help with orders and queries.</p>
          </div>
        </div>
      </div>

      <div className="text-center">
        <Link to="/products" className="btn-primary inline-flex">Browse Our Catalog</Link>
      </div>
    </div>
  );
}

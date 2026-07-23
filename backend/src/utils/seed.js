import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);

dotenv.config({ path: join(__dirname, '../../.env') });

// Models
import User       from '../models/User.model.js';
import Product    from '../models/Product.model.js';
import Order      from '../models/Order.model.js';
import Attendance from '../models/Attendance.model.js';
import Review     from '../models/Review.model.js';
import Wishlist   from '../models/Wishlist.model.js';
import Coupon     from '../models/Coupon.model.js';
import Newsletter from '../models/Newsletter.model.js';
import ActivityLog from '../models/ActivityLog.model.js';
import Question   from '../models/Question.model.js';
import ReturnRequest from '../models/ReturnRequest.model.js';
import Cart from '../models/Cart.model.js';
import Supplier from '../models/Supplier.model.js';
import PurchaseOrder from '../models/PurchaseOrder.model.js';
import TwoFactorOTP from '../models/TwoFactorOTP.model.js';

const MONGO_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/kanha_dental';

// ── SEED DATA ──────────────────────────────────────────────────────────────────

const USERS = [
  { name: 'Super Admin',    email: 'superadmin@kanhadental.com', password: 'super123',  role: 'superadmin', phone: '9800000001', avatar: 'S' },
  { name: 'Admin User',     email: 'admin@kanhadental.com',      password: 'admin123',  role: 'admin',      phone: '9800000002', avatar: 'A' },
  { name: 'Priya Sharma',   email: 'priya@kanhadental.com',      password: 'emp123',    role: 'employee',   phone: '9800000003', department: 'Sales',    salary: 25000, joiningDate: '2023-01-15', avatar: 'P' },
  { name: 'Rahul Verma',    email: 'rahul@kanhadental.com',      password: 'emp123',    role: 'employee',   phone: '9800000004', department: 'Billing',  salary: 22000, joiningDate: '2023-03-20', avatar: 'R' },
  { name: 'Anjali Mishra',  email: 'anjali@kanhadental.com',     password: 'emp123',    role: 'employee',   phone: '9800000005', department: 'Inventory',salary: 20000, joiningDate: '2023-06-01', avatar: 'A' },
  { name: 'Dr. Sneha Patel',email: 'sneha@gmail.com',            password: 'user123',   role: 'user',       phone: '9800000006', avatar: 'S', address: { street: 'MG Road', city: 'Cuttack', state: 'Odisha', pin: '753001' } },
  { name: 'Dr. Amit Das',   email: 'amit@gmail.com',             password: 'user123',   role: 'user',       phone: '9800000007', avatar: 'A', address: { street: 'Station Road', city: 'Bhubaneswar', state: 'Odisha', pin: '751001' } },
  { name: 'Dr. Renu Singh', email: 'renu@gmail.com',             password: 'user123',   role: 'user',       phone: '9800000008', avatar: 'R', address: { street: 'Park Street', city: 'Kolkata', state: 'West Bengal', pin: '700016' } },
  { name: 'Dr. Vikram Rao',    email: 'vikram@gmail.com',  password: 'user123', role: 'user', phone: '9800000009', avatar: 'V', address: { street: 'MG Road', city: 'Bengaluru', state: 'Karnataka', pin: '560001' } },
  { name: 'Dr. Kavita Nair',   email: 'kavita@gmail.com',  password: 'user123', role: 'user', phone: '9800000010', avatar: 'K', address: { street: 'Linking Road', city: 'Mumbai', state: 'Maharashtra', pin: '400050' } },
  { name: 'Dr. Suresh Iyer',   email: 'suresh@gmail.com',  password: 'user123', role: 'user', phone: '9800000011', avatar: 'S', address: { street: 'Anna Salai', city: 'Chennai', state: 'Tamil Nadu', pin: '600002' } },
  { name: 'Dr. Pooja Agarwal', email: 'pooja@gmail.com',   password: 'user123', role: 'user', phone: '9800000012', avatar: 'P', address: { street: 'FC Road', city: 'Pune', state: 'Maharashtra', pin: '411005' } },
  { name: 'Dr. Manoj Kumar',   email: 'manoj@gmail.com',   password: 'user123', role: 'user', phone: '9800000013', avatar: 'M', address: { street: 'Civil Lines', city: 'Jaipur', state: 'Rajasthan', pin: '302006' } },
  { name: 'Dr. Ritu Bansal',   email: 'ritu@gmail.com',    password: 'user123', role: 'user', phone: '9800000014', avatar: 'R', address: { street: 'Hazratganj', city: 'Lucknow', state: 'Uttar Pradesh', pin: '226001' } },
];

const PRODUCTS = [
  { name: 'ProGrip Air Turbine Handpiece', brand: 'NSK', category: 'handpieces', price: 4999, mrp: 6500, stock: 45, rating: 4.5, reviews: 128, image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=400&q=80', description: 'High-speed air turbine handpiece with 4-hole connection, LED illumination.', specs: { speed: '380,000 rpm', connection: '4-hole', light: 'LED', weight: '62g' }, tags: ['bestseller', 'new'], isFeatured: true },
  { name: 'Composite Resin Kit A2 Shade', brand: 'GC', category: 'materials', price: 1299, mrp: 1800, stock: 120, rating: 4.7, reviews: 89, image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&q=80', description: 'Light-cured nanofilled composite resin with excellent polishability.', specs: { shade: 'A2', volume: '4g syringe', cure: 'Light cure', type: 'Nanofilled' }, tags: ['bestseller'], isFeatured: true },
  { name: 'Orthodontic Bracket Kit MBT', brand: 'Ormco', category: 'ortho', price: 2199, mrp: 3000, stock: 67, rating: 4.6, reviews: 54, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Standard edgewise MBT prescription brackets.', specs: { prescription: 'MBT', slot: '0.022"', material: 'Stainless Steel', qty: '20 brackets' }, tags: ['new'] },
  { name: 'Rotary Endo Files ProTaper', brand: 'Dentsply', category: 'endodontics', price: 899, mrp: 1200, stock: 200, rating: 4.8, reviews: 213, image: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&q=80', description: 'NiTi rotary files for efficient root canal shaping.', specs: { material: 'NiTi', sizes: 'S1,S2,F1,F2,F3', qty: '6 files', sterilizable: 'Yes' }, tags: ['bestseller'], isFeatured: true },
  { name: 'Autoclave Sterilizer 23L', brand: 'Melag', category: 'sterilization', price: 28999, mrp: 35000, stock: 12, rating: 4.9, reviews: 37, image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80', description: 'Class B autoclave with 23-liter chamber.', specs: { capacity: '23L', class: 'Class B', temp: '134°C', pressure: '2.1 bar' }, tags: ['premium'] },
  { name: 'Digital Dental X-Ray Sensor RVG', brand: 'Carestream', category: 'xray', price: 89999, mrp: 110000, stock: 8, rating: 4.7, reviews: 21, image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80', description: 'Direct digital radiography sensor with high resolution.', specs: { resolution: '20 lp/mm', size: '27x36mm', interface: 'USB 3.0', exposure: 'Low dose' }, tags: ['premium', 'new'] },
  { name: 'Nitrile Examination Gloves Box 100', brand: 'Ansell', category: 'disposables', price: 299, mrp: 350, stock: 500, rating: 4.4, reviews: 342, image: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&q=80', description: 'Powder-free nitrile examination gloves.', specs: { material: 'Nitrile', qty: '100 gloves', powderfree: 'Yes', sizes: 'S,M,L,XL' }, tags: ['bestseller'], isFeatured: true },
  { name: 'Teeth Whitening Kit Professional', brand: 'Opalescence', category: 'cosmetic', price: 1899, mrp: 2500, stock: 85, rating: 4.6, reviews: 167, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Professional-grade teeth whitening system.', specs: { concentration: '35%', type: 'Carbamide Peroxide', qty: '4 syringes', shade: 'Up to 8 shades' }, tags: ['popular'] },
  { name: 'Surgical Extraction Forceps Set', brand: 'Hu-Friedy', category: 'surgery', price: 3499, mrp: 4500, stock: 30, rating: 4.8, reviews: 78, image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80', description: 'Premium stainless steel extraction forceps set.', specs: { material: 'Stainless Steel', qty: '8 pieces', sterilizable: 'Yes', handles: 'Ergonomic' }, tags: ['premium'] },
  { name: 'Dental Impression Alginate 500g', brand: '3M', category: 'materials', price: 449, mrp: 600, stock: 300, rating: 4.5, reviews: 195, image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&q=80', description: 'Fast-set alginate impression material.', specs: { weight: '500g', setting: 'Fast Set', color: 'Chromatic', ratio: '33ml/13.5g' }, tags: ['bestseller'] },
  { name: 'LED Curing Light 1500mW', brand: 'VALO', category: 'instruments', price: 3999, mrp: 5500, stock: 55, rating: 4.7, reviews: 103, image: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400&q=80', description: 'High-power LED curing light with 1500mW/cm² output.', specs: { power: '1500mW/cm²', wavelength: '380-520nm', modes: '3', battery: 'Li-Ion' }, tags: ['new', 'popular'], isFeatured: true },
  { name: 'Periodontal Probe PCP 15', brand: 'Hu-Friedy', category: 'instruments', price: 349, mrp: 450, stock: 180, rating: 4.6, reviews: 89, image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80', description: 'Color-coded periodontal probe with 15mm markings.', specs: { markings: '3,6,9,12,15mm', handle: 'Satin Steel', tip: 'Ball-ended', diameter: '0.5mm' }, tags: ['bestseller'] },
  { name: 'Dental Loupes 3.5x Magnification', brand: 'Orascoptic', category: 'instruments', price: 12999, mrp: 16000, stock: 20, rating: 4.8, reviews: 45, image: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400&q=80', description: 'Ergonomic TTL dental loupes with 3.5x magnification.', specs: { magnification: '3.5x', weight: '45g', focusRange: '420mm', frame: 'Titanium' }, tags: ['premium'] },
  { name: 'Ultrasonic Scaler EMS', brand: 'EMS', category: 'instruments', price: 8999, mrp: 12000, stock: 25, rating: 4.7, reviews: 67, image: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400&q=80', description: 'Piezoelectric ultrasonic scaler with multiple tip options.', specs: { type: 'Piezoelectric', tips: '7 included', freq: '28-36kHz', power: '5W' }, tags: ['popular'] },
  { name: 'Surgical Sutures 3-0 Silk Box', brand: 'Ethicon', category: 'surgery', price: 699, mrp: 900, stock: 150, rating: 4.5, reviews: 112, image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80', description: 'Sterile braided silk sutures, non-absorbable.', specs: { size: '3-0', length: '45cm', needle: 'C-6', qty: '12 per box' }, tags: ['bestseller'] },

  // ── Additional Handpieces ──────────────────────────────────────────────
  { name: 'Contra Angle Slow Speed Handpiece', brand: 'W&H', category: 'handpieces', price: 3499, mrp: 4600, stock: 60, rating: 4.4, reviews: 76, image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=400&q=80', description: 'Push-button contra angle handpiece for slow-speed procedures.', specs: { connection: 'E-type', ratio: '1:1', sterilizable: 'Autoclavable', weight: '58g' }, tags: ['popular'] },
  { name: 'Endodontic Motor with Apex Locator', brand: 'NSK', category: 'handpieces', price: 15999, mrp: 19500, stock: 18, rating: 4.7, reviews: 41, image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=400&q=80', description: 'Cordless endo motor with built-in apex locator for root canal treatment.', specs: { torque: 'Auto-adjust', battery: 'Li-Ion', display: 'OLED', modes: '8 programmable' }, tags: ['premium', 'new'], isFeatured: true },
  { name: 'Straight Handpiece HP', brand: 'NSK', category: 'handpieces', price: 2299, mrp: 2999, stock: 90, rating: 4.3, reviews: 58, image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=400&q=80', description: 'Straight handpiece for laboratory and surgical trimming work.', specs: { connection: 'HP standard', speed: '20,000 rpm', sterilizable: 'Yes' }, tags: [] },
  { name: 'Air Turbine Handpiece Mini Head', brand: 'KaVo', category: 'handpieces', price: 6499, mrp: 8200, stock: 32, rating: 4.6, reviews: 63, image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=400&q=80', description: 'Compact mini-head turbine for improved posterior access.', specs: { speed: '400,000 rpm', head: 'Mini', connection: '4-hole', light: 'Fiber Optic' }, tags: ['popular'] },

  // ── Additional Instruments ──────────────────────────────────────────────
  { name: 'Dental Mouth Mirror Set (12pc)', brand: 'GDC', category: 'instruments', price: 599, mrp: 800, stock: 220, rating: 4.4, reviews: 134, image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80', description: 'Front-surface mouth mirrors with cone socket handles.', specs: { qty: '12 pieces', size: '#5', coating: 'Rhodium', handle: 'Cone Socket' }, tags: ['bestseller'] },
  { name: 'Extraction Elevator Set', brand: 'GDC', category: 'instruments', price: 1899, mrp: 2400, stock: 70, rating: 4.5, reviews: 55, image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80', description: 'Set of straight and curved elevators for tooth extraction.', specs: { qty: '6 pieces', material: 'Stainless Steel', sterilizable: 'Yes' }, tags: [] },
  { name: 'Articulating Paper Forceps & Strips', brand: 'GC', category: 'instruments', price: 249, mrp: 320, stock: 300, rating: 4.2, reviews: 88, image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80', description: 'Articulating paper strips with holding forceps for bite check.', specs: { thickness: '40 microns', qty: '144 strips + forceps' }, tags: [] },
  { name: 'Cheek Retractor Autoclavable', brand: 'GDC', category: 'instruments', price: 199, mrp: 260, stock: 250, rating: 4.3, reviews: 72, image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80', description: 'Autoclavable cheek retractor for clear intra-oral photography.', specs: { material: 'Medical Silicone', sizes: 'S,M,L' }, tags: [] },

  // ── Additional Materials ──────────────────────────────────────────────
  { name: 'Glass Ionomer Cement Type II', brand: 'GC', category: 'materials', price: 899, mrp: 1150, stock: 140, rating: 4.6, reviews: 97, image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&q=80', description: 'Restorative glass ionomer cement with fluoride release.', specs: { type: 'Type II', packSize: '15g powder + 10ml liquid', shade: 'A2/A3' }, tags: ['bestseller'], bulkPricing: [{ minQty: 5, maxQty: 9, price: 850, discount: 5 }, { minQty: 10, maxQty: null, price: 799, discount: 11 }] },
  { name: 'Etchant Gel 37% Phosphoric Acid', brand: '3M', category: 'materials', price: 349, mrp: 450, stock: 260, rating: 4.5, reviews: 121, image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&q=80', description: 'Blue etchant gel for enamel and dentin conditioning.', specs: { concentration: '37%', volume: '3x5ml syringes', color: 'Blue' }, tags: [] },
  { name: 'Dental Bonding Agent 5th Gen', brand: 'Kerr', category: 'materials', price: 1599, mrp: 2100, stock: 95, rating: 4.7, reviews: 84, image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&q=80', description: 'Single-bottle total-etch bonding agent.', specs: { generation: '5th', volume: '6ml bottle', cure: 'Light Cure' }, tags: ['popular'] },
  { name: 'Temporary Crown & Bridge Material', brand: 'GC', category: 'materials', price: 1099, mrp: 1400, stock: 110, rating: 4.4, reviews: 62, image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&q=80', description: 'Self-cure temporary crown and bridge resin.', specs: { shades: 'A1,A2,A3', mixing: 'Automix cartridge', setTime: '3 min' }, tags: [] },

  // ── Additional Orthodontics ──────────────────────────────────────────────
  { name: 'Self-Ligating Ceramic Brackets', brand: '3M', category: 'ortho', price: 4999, mrp: 6500, stock: 40, rating: 4.7, reviews: 38, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Aesthetic self-ligating ceramic brackets, full set.', specs: { material: 'Ceramic', slot: '0.022"', qty: '20 brackets' }, tags: ['premium', 'new'] },
  { name: 'NiTi Archwires Round Set', brand: 'Ormco', category: 'ortho', price: 799, mrp: 1050, stock: 150, rating: 4.5, reviews: 71, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Superelastic NiTi round archwires, upper and lower.', specs: { material: 'NiTi', sizes: '.012-.018', qty: '10 pairs' }, tags: ['bestseller'] },
  { name: 'Orthodontic Elastic Bands (Pack)', brand: 'TP Orthodontics', category: 'ortho', price: 199, mrp: 260, stock: 400, rating: 4.3, reviews: 145, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Latex elastic bands for orthodontic traction, assorted sizes.', specs: { qty: '100 per pack', sizes: '3/16"-5/16"' }, tags: [] },
  { name: 'Clear Aligner Trimming Kit', brand: 'Ortho Essentials', category: 'ortho', price: 1299, mrp: 1700, stock: 55, rating: 4.4, reviews: 29, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Precision trimming and polishing kit for clear aligner therapy.', specs: { qty: '5 tools', material: 'Tungsten Carbide' }, tags: ['new'] },

  // ── Additional Endodontics ──────────────────────────────────────────────
  { name: 'Gutta Percha Points (Assorted)', brand: 'Dentsply', category: 'endodontics', price: 249, mrp: 320, stock: 350, rating: 4.5, reviews: 156, image: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&q=80', description: 'Standardized gutta percha points for root canal obturation.', specs: { sizes: '15-40', qty: '120 points/box' }, tags: ['bestseller'] },
  { name: 'Root Canal Sealer Paste', brand: 'AH Plus', category: 'endodontics', price: 1899, mrp: 2400, stock: 60, rating: 4.6, reviews: 47, image: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&q=80', description: 'Epoxy resin-based root canal sealer, dual-syringe system.', specs: { volume: '2x5g', mixing: 'Automix', setTime: '8hrs' }, tags: ['premium'] },
  { name: 'K-Files Stainless Steel Set', brand: 'Mani', category: 'endodontics', price: 349, mrp: 450, stock: 220, rating: 4.4, reviews: 98, image: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&q=80', description: 'Hand K-files for canal negotiation and preparation.', specs: { sizes: '08-40', length: '25mm', qty: '6 files' }, tags: [] },
  { name: 'Endo Irrigation Syringe & Needles', brand: 'Prime Dental', category: 'endodontics', price: 399, mrp: 520, stock: 180, rating: 4.3, reviews: 66, image: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&q=80', description: 'Side-vented irrigation needles with luer-lock syringes.', specs: { qty: '10 needles + 3 syringes', gauge: '27G' }, tags: [] },

  // ── Additional Sterilization ──────────────────────────────────────────────
  { name: 'Ultrasonic Cleaner 3L', brand: 'Elmasonic', category: 'sterilization', price: 6999, mrp: 8900, stock: 25, rating: 4.6, reviews: 44, image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80', description: 'Ultrasonic cleaning bath for instrument pre-sterilization cleaning.', specs: { capacity: '3L', frequency: '40kHz', timer: 'Digital' }, tags: ['popular'] },
  { name: 'Autoclave Sterilization Pouches', brand: 'Sklar', category: 'sterilization', price: 449, mrp: 600, stock: 400, rating: 4.5, reviews: 187, image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80', description: 'Self-sealing sterilization pouches with color-change indicator.', specs: { size: '90x260mm', qty: '200 pouches' }, tags: ['bestseller'] },
  { name: 'UV Sterilization Cabinet', brand: 'GDC', category: 'sterilization', price: 8999, mrp: 11500, stock: 15, rating: 4.4, reviews: 22, image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80', description: 'UV cabinet for storage of sterilized instruments.', specs: { capacity: 'Medium tray x4', timer: '15/30/60 min' }, tags: [] },
  { name: 'Chemical Indicator Strips Class 4', brand: '3M', category: 'sterilization', price: 599, mrp: 780, stock: 200, rating: 4.5, reviews: 63, image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80', description: 'Class 4 chemical indicator strips for autoclave cycle verification.', specs: { qty: '250 strips', class: 'Class 4' }, tags: [] },

  // ── Additional X-Ray & Imaging ──────────────────────────────────────────────
  { name: 'Intraoral X-Ray Unit Portable', brand: 'Genoray', category: 'xray', price: 145000, mrp: 175000, stock: 5, rating: 4.8, reviews: 12, image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80', description: 'Handheld portable intraoral X-ray unit with DC generator.', specs: { output: '60kVp', battery: 'Rechargeable Li-Ion', weight: '1.7kg' }, tags: ['premium'] },
  { name: 'X-Ray Lead Apron with Thyroid Collar', brand: 'Barrier', category: 'xray', price: 3499, mrp: 4300, stock: 40, rating: 4.6, reviews: 55, image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80', description: 'Lead-equivalent apron with thyroid collar for radiation protection.', specs: { leadEquiv: '0.35mm Pb', size: 'Universal' }, tags: [] },
  { name: 'Panoramic X-Ray Film (Box)', brand: 'Kodak', category: 'xray', price: 1299, mrp: 1650, stock: 90, rating: 4.3, reviews: 34, image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80', description: 'Panoramic radiography film for conventional OPG machines.', specs: { qty: '25 films', size: '15x30cm' }, tags: [] },
  { name: 'Bite-Wing X-Ray Positioning Kit', brand: 'Rinn', category: 'xray', price: 1899, mrp: 2400, stock: 35, rating: 4.5, reviews: 27, image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80', description: 'Reusable film/sensor positioning kit for accurate bite-wing shots.', specs: { qty: '4 positioners', autoclavable: 'Yes' }, tags: [] },

  // ── Additional Disposables ──────────────────────────────────────────────
  { name: '3-Ply Disposable Face Masks (50pc)', brand: 'Dynarex', category: 'disposables', price: 199, mrp: 260, stock: 600, rating: 4.4, reviews: 289, image: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&q=80', description: 'Fluid-resistant 3-ply face masks with ear loops.', specs: { qty: '50 masks', layers: '3-ply' }, tags: ['bestseller'] },
  { name: 'Disposable Plastic Bibs (Pack)', brand: 'Crosstex', category: 'disposables', price: 249, mrp: 320, stock: 350, rating: 4.3, reviews: 112, image: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&q=80', description: 'Waterproof patient bibs with poly-lined backing.', specs: { qty: '125 bibs', size: '33x48cm' }, tags: [] },
  { name: 'Saliva Ejector Tips (Box)', brand: 'GDC', category: 'disposables', price: 149, mrp: 200, stock: 500, rating: 4.2, reviews: 176, image: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&q=80', description: 'Disposable saliva ejector tips, clear.', specs: { qty: '100 tips' }, tags: [] },
  { name: 'Disposable Dental Bib Clips', brand: 'GDC', category: 'disposables', price: 129, mrp: 170, stock: 300, rating: 4.1, reviews: 54, image: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&q=80', description: 'Chain-style bib clips with autoclavable option.', specs: { qty: '10 clips' }, tags: [] },

  // ── Additional Cosmetic Dentistry ──────────────────────────────────────────────
  { name: 'Dental Veneers Shade Guide', brand: 'VITA', category: 'cosmetic', price: 2499, mrp: 3200, stock: 45, rating: 4.6, reviews: 41, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Complete shade guide for veneer and crown color matching.', specs: { shades: '29 tabs', case: 'Included' }, tags: [] },
  { name: 'In-Office Whitening LED Lamp', brand: 'Beyond', category: 'cosmetic', price: 15999, mrp: 20000, stock: 12, rating: 4.7, reviews: 26, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Cordless LED whitening accelerator lamp for in-chair treatment.', specs: { power: '270 LEDs', wireless: 'Yes', timer: 'Built-in' }, tags: ['premium'] },
  { name: 'Take-Home Whitening Trays Kit', brand: 'Philips Zoom', category: 'cosmetic', price: 999, mrp: 1300, stock: 100, rating: 4.5, reviews: 88, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Custom tray whitening kit with 16% carbamide peroxide gel.', specs: { concentration: '16%', syringes: '4x3ml' }, tags: ['popular'] },
  { name: 'Dental Composite Polishing Kit', brand: 'Shofu', category: 'cosmetic', price: 1799, mrp: 2300, stock: 60, rating: 4.6, reviews: 53, image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80', description: 'Multi-step polishing points and discs for high-gloss composite finish.', specs: { qty: '12-piece kit', grit: 'Coarse to Ultra-fine' }, tags: [] },

  // ── Additional Oral Surgery ──────────────────────────────────────────────
  { name: 'Bone Graft Material Synthetic', brand: 'Osteogen', category: 'surgery', price: 5999, mrp: 7500, stock: 20, rating: 4.7, reviews: 19, image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80', description: 'Resorbable synthetic bone graft granules for ridge preservation.', specs: { volume: '0.5cc', composition: 'Calcium Sulfate' }, tags: ['premium'] },
  { name: 'Surgical Scalpel Blades (Box)', brand: 'Swann-Morton', category: 'surgery', price: 349, mrp: 450, stock: 250, rating: 4.5, reviews: 92, image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80', description: 'Sterile carbon steel scalpel blades, size #15.', specs: { size: '#15', qty: '100 blades' }, tags: [] },
  { name: 'Dental Implant Surgical Kit', brand: 'Osstem', category: 'surgery', price: 34999, mrp: 42000, stock: 8, rating: 4.8, reviews: 15, image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80', description: 'Complete surgical drill kit for implant site preparation.', specs: { drills: '12-piece set', case: 'Autoclavable' }, tags: ['premium', 'new'], isFeatured: true },
  { name: 'Hemostatic Gauze Sponges', brand: 'Surgicel', category: 'surgery', price: 799, mrp: 1000, stock: 130, rating: 4.6, reviews: 47, image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80', description: 'Absorbable hemostatic gauze for post-extraction bleeding control.', specs: { qty: '10 sponges', size: '5x7.5cm' }, tags: [] },
];

const COUPON_DEFS = [
  { code: 'WELCOME10', description: '10% off your first order',      discountType: 'percentage', discountValue: 10, maxDiscount: 500,  minOrderValue: 500,  usageLimit: 0,   daysValid: 365 },
  { code: 'FLAT500',   description: 'Flat ₹500 off on bulk orders',  discountType: 'flat',       discountValue: 500,                     minOrderValue: 3000, usageLimit: 100, daysValid: 90 },
  { code: 'BULK15',    description: '15% off for clinics ordering in bulk', discountType: 'percentage', discountValue: 15, maxDiscount: 2000, minOrderValue: 5000, usageLimit: 50, daysValid: 60 },
  { code: 'FESTIVE20', description: 'Festive season special — 20% off', discountType: 'percentage', discountValue: 20, maxDiscount: 1500, minOrderValue: 2000, usageLimit: 30, daysValid: 30 },
  { code: 'NEWUSER',   description: 'Flat ₹200 off for new customers', discountType: 'flat',       discountValue: 200,                    minOrderValue: 1000, usageLimit: 0,  daysValid: 180 },
  { code: 'EXPIRED50', description: '(Expired) 50% off promo — for testing', discountType: 'percentage', discountValue: 50, maxDiscount: 3000, minOrderValue: 1000, usageLimit: 10, daysValid: -10 },
];

const NEWSLETTER_EMAILS = [
  'contact.drpatel@gmail.com', 'clinicadmin.mumbai@gmail.com', 'smiles.dental@gmail.com',
  'brightsmile.clinic@gmail.com', 'oralcare.bhubaneswar@gmail.com', 'dentalworld.chennai@gmail.com',
  'toothcare.pune@gmail.com', 'newsletter.subscriber1@gmail.com', 'dentist.jaipur@gmail.com',
];

const REVIEW_COMMENTS = [
  { rating: 5, title: 'Excellent quality',       comment: 'Exactly as described, works great in daily practice. Will order again.' },
  { rating: 5, title: 'Highly recommend',        comment: 'Great value for money and fast delivery. My go-to supplier now.' },
  { rating: 4, title: 'Good product',            comment: 'Does the job well, though packaging could be sturdier for shipping.' },
  { rating: 5, title: 'Best in the market',      comment: 'Used several brands before, this one performs the best by far.' },
  { rating: 4, title: 'Reliable and consistent', comment: 'Consistent quality across batches. Happy with the purchase.' },
  { rating: 3, title: 'Decent, not exceptional', comment: 'Gets the job done but nothing special compared to competitors.' },
  { rating: 5, title: 'Perfect for our clinic',  comment: 'Our whole team switched to this after a trial batch. No complaints.' },
  { rating: 4, title: 'Worth the price',         comment: 'A bit pricier than alternatives but the quality justifies it.' },
];

// ── MAIN SEED FUNCTION ─────────────────────────────────────────────────────────
const seed = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Product.deleteMany({}),
      Order.deleteMany({}),
      Attendance.deleteMany({}),
      Review.deleteMany({}),
      Wishlist.deleteMany({}),
      Coupon.deleteMany({}),
      Newsletter.deleteMany({}),
      ActivityLog.deleteMany({}),
      Question.deleteMany({}),
      ReturnRequest.deleteMany({}),
      Cart.deleteMany({}),
      Supplier.deleteMany({}),
      PurchaseOrder.deleteMany({}),
      TwoFactorOTP.deleteMany({}),
    ]);
    console.log('🗑  Cleared existing data');

    // Seed Users
    const createdUsers = await User.insertMany(USERS.map(u => ({
      ...u,
      password: bcrypt.hashSync(u.password, 12),
    })));
    console.log(`👥 Seeded ${createdUsers.length} users`);

    const superAdmin = createdUsers.find(u => u.role === 'superadmin');
    const admin      = createdUsers.find(u => u.role === 'admin');
    const customers  = createdUsers.filter(u => u.role === 'user');
    const employees  = createdUsers.filter(u => u.role === 'employee');

    // Seed Products
    const createdProducts = await Product.insertMany(PRODUCTS.map(p => ({
      ...p,
      discount: Math.round((1 - p.price / p.mrp) * 100),
      images: [p.image],
      createdBy: admin._id,
      updatedBy: admin._id,
      priceHistory: [{ price: p.price, mrp: p.mrp, changedBy: admin._id, note: 'Initial price (seeded)' }],
    })));
    console.log(`📦 Seeded ${createdProducts.length} products`);

    // Seed Suppliers, then link a subset of products to them by category
    const SUPPLIER_DEFS = [
      { name: 'NSK Dental India Pvt Ltd', contactPerson: 'Rajesh Mehta', email: 'sales@nskdental.example', phone: '9811122233', address: 'Andheri East, Mumbai, Maharashtra', gstNumber: '27AABCN1234E1Z5', categories: ['handpieces', 'instruments'], notes: 'Primary handpiece supplier, 15-day payment terms.' },
      { name: '3M Oral Care Distributors', contactPerson: 'Sunita Rao', email: 'orders@3moralcare.example', phone: '9822233344', address: 'Whitefield, Bengaluru, Karnataka', gstNumber: '29AABC3M567F1Z2', categories: ['materials', 'endodontics'], notes: 'Bulk discounts available above ₹50,000/order.' },
      { name: 'Dentsply Sirona Supplies', contactPerson: 'Arvind Kumar', email: 'b2b@dentsplysirona.example', phone: '9833344455', address: 'Sector 18, Gurugram, Haryana', gstNumber: '06AABCD8912G1Z8', categories: ['xray', 'cosmetic', 'surgery'], notes: '' },
      { name: 'Odisha Surgical & Sterile Co.', contactPerson: 'Prakash Nayak', email: 'contact@odishasurgical.example', phone: '9844455566', address: 'Chandrasekharpur, Bhubaneswar, Odisha', gstNumber: '21AABCO4567H1Z1', categories: ['sterilization', 'disposables'], notes: 'Local supplier, same-week delivery within Odisha.' },
      { name: 'Ortho Solutions India', contactPerson: '', email: '', phone: '9855566677', address: 'Kothrud, Pune, Maharashtra', gstNumber: '', categories: ['ortho'], notes: 'New vendor, under evaluation.' },
    ];
    const createdSuppliers = await Supplier.insertMany(SUPPLIER_DEFS.map(s => ({ ...s, createdBy: superAdmin._id })));
    console.log(`🚚 Seeded ${createdSuppliers.length} suppliers`);

    const supplierByCategory = {};
    createdSuppliers.forEach(s => s.categories.forEach(cat => { supplierByCategory[cat] = s._id; }));
    const linkOps = createdProducts
      .filter(p => supplierByCategory[p.category] && Math.random() < 0.7) // link ~70% of eligible products
      .map(p => ({ updateOne: { filter: { _id: p._id }, update: { supplier: supplierByCategory[p.category] } } }));
    if (linkOps.length) await Product.bulkWrite(linkOps);
    console.log(`🔗 Linked ${linkOps.length} products to suppliers`);

    // Seed a few sample Purchase Orders across different stages of the workflow
    const poNumber = (i) => `PO-${(20260600 + i).toString()}-${100 + i}`;
    const pickProductsFor = (supplier) => createdProducts.filter(p => supplier.categories.includes(p.category)).slice(0, 2);

    const poDefs = [];
    // 1. Draft — not yet sent to supplier
    const s1 = createdSuppliers[0];
    const items1 = pickProductsFor(s1).map(p => ({ product: p._id, name: p.name, qty: 30, costPrice: Math.round(p.price * 0.6), qtyReceived: 0 }));
    poDefs.push({ poNumber: poNumber(1), supplier: s1._id, items: items1, totalCost: items1.reduce((s,i)=>s+i.qty*i.costPrice,0), status: 'draft', createdBy: admin._id, createdAt: new Date(Date.now() - 1000*60*60*24*2) });

    // 2. Ordered — sent, awaiting delivery
    const s2 = createdSuppliers[1];
    const items2 = pickProductsFor(s2).map(p => ({ product: p._id, name: p.name, qty: 50, costPrice: Math.round(p.price * 0.6), qtyReceived: 0 }));
    const orderedAt2 = new Date(Date.now() - 1000*60*60*24*3);
    poDefs.push({ poNumber: poNumber(2), supplier: s2._id, items: items2, totalCost: items2.reduce((s,i)=>s+i.qty*i.costPrice,0), status: 'ordered', orderedAt: orderedAt2, createdBy: admin._id, createdAt: orderedAt2, expectedDelivery: new Date(Date.now() + 1000*60*60*24*4) });

    // 3. Partially received
    const s3 = createdSuppliers[2];
    const items3raw = pickProductsFor(s3);
    const items3 = items3raw.map((p, i) => ({ product: p._id, name: p.name, qty: 40, costPrice: Math.round(p.price * 0.6), qtyReceived: i === 0 ? 25 : 0 }));
    const orderedAt3 = new Date(Date.now() - 1000*60*60*24*6);
    poDefs.push({ poNumber: poNumber(3), supplier: s3._id, items: items3, totalCost: items3.reduce((s,i)=>s+i.qty*i.costPrice,0), status: 'partially_received', orderedAt: orderedAt3, createdBy: superAdmin._id, createdAt: orderedAt3 });

    // 4. Fully received (historical)
    const s4 = createdSuppliers[3];
    const items4 = pickProductsFor(s4).map(p => ({ product: p._id, name: p.name, qty: 25, costPrice: Math.round(p.price * 0.6), qtyReceived: 25 }));
    const orderedAt4 = new Date(Date.now() - 1000*60*60*24*14);
    const receivedAt4 = new Date(Date.now() - 1000*60*60*24*10);
    poDefs.push({ poNumber: poNumber(4), supplier: s4._id, items: items4, totalCost: items4.reduce((s,i)=>s+i.qty*i.costPrice,0), status: 'received', orderedAt: orderedAt4, receivedAt: receivedAt4, createdBy: admin._id, createdAt: orderedAt4 });

    const createdPOs = await PurchaseOrder.insertMany(poDefs.filter(p => p.items.length > 0));
    console.log(`📋 Seeded ${createdPOs.length} purchase orders (draft/ordered/partial/received)`);

    // Seed Orders — generate a realistic spread across statuses, dates, payment methods & coupons
    const STATUS_WEIGHTS = [
      ['delivered', 14], ['shipped', 4], ['out_for_delivery', 3],
      ['confirmed', 3], ['processing', 3], ['cancelled', 3],
    ];
    const weightedStatus = () => {
      const total = STATUS_WEIGHTS.reduce((s, [, w]) => s + w, 0);
      let r = Math.random() * total;
      for (const [status, w] of STATUS_WEIGHTS) { if (r < w) return status; r -= w; }
      return 'delivered';
    };
    const PAYMENT_METHODS = ['UPI', 'Card', 'Cash', 'COD'];
    const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

    const orders = [];
    const TOTAL_ORDERS = 30;
    for (let i = 0; i < TOTAL_ORDERS; i++) {
      const isWalkIn = Math.random() < 0.2;
      const customer = isWalkIn ? null : rand(customers);
      const daysAgo = randInt(0, 89);
      const createdAt = new Date(); createdAt.setDate(createdAt.getDate() - daysAgo);

      const numItems = randInt(1, 3);
      const chosenProducts = [];
      for (let n = 0; n < numItems; n++) chosenProducts.push(rand(createdProducts));
      const items = chosenProducts.map(p => {
        const qty = randInt(1, 4);
        return { product: p._id, name: p.name, brand: p.brand, image: p.image, price: p.price, mrp: p.mrp, qty, total: p.price * qty };
      });
      const subtotal = items.reduce((s, i) => s + i.total, 0);

      let discount = 0;
      const applyCoupon = !isWalkIn && Math.random() < 0.25;
      if (applyCoupon) {
        const eligible = COUPON_DEFS.filter(c => c.daysValid > 0 && subtotal >= c.minOrderValue);
        if (eligible.length) {
          const c = rand(eligible);
          discount = c.discountType === 'flat' ? c.discountValue : Math.min(Math.round(subtotal * c.discountValue / 100), c.maxDiscount || Infinity);
        }
      }

      const shipping = subtotal >= 2000 ? 0 : 150;
      const gst = Math.round((subtotal - discount) * 0.18);
      const total = subtotal - discount + gst + shipping;
      const status = isWalkIn ? rand(['delivered', 'delivered', 'cancelled']) : weightedStatus();
      const address = isWalkIn
        ? { full: 'Walk-in Customer' }
        : { name: customer.name, phone: customer.phone, street: customer.address?.street || 'MG Road', city: customer.address?.city || 'Cuttack', state: customer.address?.state || 'Odisha', pin: customer.address?.pin || '753001' };

      // Build a realistic statusHistory progression leading up to the final status
      const FORWARD_STEPS = ['processing', 'confirmed', 'shipped', 'out_for_delivery', 'delivered'];
      const statusHistory = [];
      if (isWalkIn) {
        statusHistory.push({ status: 'delivered', changedAt: createdAt, changedBy: rand(employees)._id });
      } else if (status === 'cancelled') {
        // Cancelled from some point early in the journey
        const cancelPoint = randInt(0, 1); // processing or confirmed
        for (let s = 0; s <= cancelPoint; s++) {
          const stepTime = new Date(createdAt); stepTime.setHours(stepTime.getHours() + s * randInt(2, 8));
          statusHistory.push({ status: FORWARD_STEPS[s], changedAt: stepTime, changedBy: s === 0 ? customer._id : admin._id });
        }
        const cancelTime = new Date(createdAt); cancelTime.setHours(cancelTime.getHours() + (cancelPoint + 1) * randInt(2, 8));
        statusHistory.push({ status: 'cancelled', changedAt: cancelTime, changedBy: customer._id });
      } else {
        const finalIdx = FORWARD_STEPS.indexOf(status);
        for (let s = 0; s <= finalIdx; s++) {
          const stepTime = new Date(createdAt); stepTime.setHours(stepTime.getHours() + s * randInt(4, 20));
          statusHistory.push({ status: FORWARD_STEPS[s], changedAt: stepTime, changedBy: s === 0 ? customer._id : admin._id });
        }
      }

      orders.push({
        user: isWalkIn ? undefined : customer._id,
        customerName: isWalkIn ? `Walk-in Customer ${i + 1}` : customer.name,
        customerPhone: isWalkIn ? `98000001${String(i).padStart(2, '0')}` : customer.phone,
        isWalkIn,
        items, address,
        subtotal, gst, shipping, discount, total,
        paymentMethod: isWalkIn ? 'Cash' : rand(PAYMENT_METHODS),
        paymentStatus: status === 'cancelled' ? 'refunded' : 'paid',
        status,
        statusHistory,
        deliveredAt: status === 'delivered' ? statusHistory[statusHistory.length - 1].changedAt : undefined,
        billedBy: isWalkIn ? rand(employees)._id : admin._id,
        createdAt,
      });
    }

    const createdOrders = await Order.insertMany(orders.map((o, idx) => ({
      ...o,
      orderId:   `ORD-${o.createdAt.getTime().toString().slice(-8)}-${idx}`,
      invoiceNo: `INV-${o.createdAt.getFullYear()}-${o.createdAt.getTime().toString().slice(-6)}`,
    })));
    console.log(`🛒 Seeded ${createdOrders.length} orders (statuses: ${[...new Set(createdOrders.map(o => o.status))].join(', ')})`);

    // Seed Coupons
    const createdCoupons = await Coupon.insertMany(COUPON_DEFS.map(c => {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + c.daysValid);
      return {
        code: c.code, description: c.description, discountType: c.discountType,
        discountValue: c.discountValue, maxDiscount: c.maxDiscount || 0, minOrderValue: c.minOrderValue,
        usageLimit: c.usageLimit, usedCount: c.daysValid < 0 ? c.usageLimit : randInt(0, Math.min(5, c.usageLimit || 5)),
        expiresAt, isActive: c.daysValid > 0, createdBy: superAdmin._id,
      };
    }));
    console.log(`🎟️  Seeded ${createdCoupons.length} coupons`);

    // Seed Newsletter subscribers
    const createdSubscribers = await Newsletter.insertMany(NEWSLETTER_EMAILS.map(email => ({ email })));
    console.log(`📧 Seeded ${createdSubscribers.length} newsletter subscribers`);

    // Seed Reviews — spread across most products, from random customers
    const reviewDocs = [];
    const reviewedPairs = new Set();
    const productsToReview = createdProducts.filter(() => Math.random() < 0.6); // ~60% of products get reviews
    for (const product of productsToReview) {
      const numReviews = randInt(1, 4);
      for (let r = 0; r < numReviews; r++) {
        const reviewer = rand(customers);
        const key = `${product._id}-${reviewer._id}`;
        if (reviewedPairs.has(key)) continue;
        reviewedPairs.add(key);
        const template = rand(REVIEW_COMMENTS);
        reviewDocs.push({
          product: product._id, user: reviewer._id,
          rating: template.rating, title: template.title, comment: template.comment,
          isVerified: Math.random() < 0.7,
        });
      }
    }
    const createdReviews = await Review.insertMany(reviewDocs, { ordered: false }).catch(e => e.insertedDocs || []);
    console.log(`⭐ Seeded ${Array.isArray(createdReviews) ? createdReviews.length : reviewDocs.length} reviews`);

    // Seed Product Q&A — a mix of answered and unanswered questions
    const QUESTION_TEMPLATES = [
      { q: 'Does this fit standard NSK handpieces?', a: 'Yes, this is compatible with all standard NSK connections.' },
      { q: 'Is this autoclavable?', a: 'Yes, it can be autoclaved up to 135°C.' },
      { q: 'What is the warranty period?', a: 'This product comes with a 6-month manufacturer warranty.' },
      { q: 'Do you have this in bulk packs?', a: 'Yes, bulk pricing is shown automatically once you add higher quantities to your cart.' },
      { q: 'Is this suitable for pediatric use?', unanswered: true },
      { q: 'How long does shipping usually take?', unanswered: true },
      { q: 'Can I get a GST invoice for this order?', a: 'Yes, a GST invoice is generated automatically and available for download from your Orders page.' },
    ];
    const qaProducts = createdProducts.filter(() => Math.random() < 0.3);
    const questionDocs = qaProducts.map(product => {
      const t = rand(QUESTION_TEMPLATES);
      const askedAt = new Date(); askedAt.setDate(askedAt.getDate() - randInt(1, 20));
      const doc = { product: product._id, user: rand(customers)._id, question: t.q, createdAt: askedAt };
      if (!t.unanswered) {
        doc.answer = t.a;
        doc.answeredBy = admin._id;
        doc.answeredAt = new Date(askedAt.getTime() + 1000 * 60 * 60 * randInt(2, 48));
      }
      return doc;
    });
    await Question.insertMany(questionDocs);
    console.log(`❓ Seeded ${questionDocs.length} product questions (${questionDocs.filter(q => !q.answer).length} unanswered)`);

    // Seed Wishlists for a few customers
    const wishlistDocs = customers.slice(0, 5).map(customer => ({
      user: customer._id,
      products: Array.from({ length: randInt(2, 5) }, () => rand(createdProducts)._id),
    }));
    await Wishlist.insertMany(wishlistDocs);
    console.log(`💙 Seeded ${wishlistDocs.length} wishlists`);

    // Seed a few sample Return Requests against delivered, non-walk-in orders
    const deliveredOrders = createdOrders.filter(o => o.status === 'delivered' && !o.isWalkIn);
    const RETURN_REASONS = ['Received damaged item', 'Wrong item received', 'Item not as described', 'No longer needed'];
    const returnStatusCycle = ['pending', 'approved', 'refunded', 'rejected'];
    const returnDocs = deliveredOrders.slice(0, 6).map((order, idx) => {
      const status = returnStatusCycle[idx % returnStatusCycle.length];
      const item = order.items[0];
      const doc = {
        order: order._id,
        user: order.user,
        items: [{ product: item.product, name: item.name, qty: 1, reason: rand(RETURN_REASONS) }],
        reason: rand(RETURN_REASONS),
        status,
        createdAt: new Date(order.createdAt.getTime() + 1000 * 60 * 60 * 24 * randInt(1, 5)),
      };
      if (status !== 'pending') {
        doc.processedBy = admin._id;
        doc.processedAt = new Date(doc.createdAt.getTime() + 1000 * 60 * 60 * randInt(4, 48));
        doc.adminNote = status === 'rejected' ? 'Item shows signs of use beyond opening for inspection.' : '';
      }
      if (status === 'refunded') doc.refundAmount = order.total;
      return doc;
    });
    await ReturnRequest.insertMany(returnDocs);
    console.log(`↩️  Seeded ${returnDocs.length} return requests`);

    // Seed a couple of sample carts to demonstrate abandoned-cart tracking
    const abandonedAt = new Date(); abandonedAt.setHours(abandonedAt.getHours() - 6); // past the 3h threshold
    const activeAt = new Date(); activeAt.setMinutes(activeAt.getMinutes() - 10); // recent, not abandoned
    const cartDocs = [
      {
        user: customers[0]._id,
        items: [
          { product: createdProducts[2]._id, qty: 2 },
          { product: createdProducts[7]._id, qty: 1 },
        ],
        createdAt: abandonedAt,
        updatedAt: abandonedAt,
        reminderSentAt: null, // eligible for a reminder on next job run
      },
      {
        user: customers[1]._id,
        items: [{ product: createdProducts[10]._id, qty: 3 }],
        createdAt: activeAt,
        updatedAt: activeAt, // customer shopping right now — not yet eligible
        reminderSentAt: null,
      },
    ];
    await Cart.insertMany(cartDocs);
    console.log(`🛍️  Seeded ${cartDocs.length} sample carts (1 abandoned, 1 active)`);

    // Seed Attendance (last 30 days for all employees)
    const attendanceRecords = [];
    for (let d = 29; d >= 0; d--) {
      const date = new Date(); date.setDate(date.getDate() - d);
      const dateStr = date.toISOString().split('T')[0];
      const isWeekend = [0].includes(date.getDay()); // Sunday off
      for (const emp of employees) {
        if (isWeekend) continue;
        const roll = Math.random();
        if (roll < 0.8) {
          attendanceRecords.push({ user: emp._id, date: dateStr, checkIn: '09:05', checkOut: '18:00', status: 'present' });
        } else if (roll < 0.9) {
          attendanceRecords.push({ user: emp._id, date: dateStr, checkIn: '09:45', checkOut: '18:30', status: 'late' });
        } else {
          attendanceRecords.push({ user: emp._id, date: dateStr, checkIn: null, checkOut: null, status: 'absent' });
        }
      }
    }
    await Attendance.insertMany(attendanceRecords);
    console.log(`🕐 Seeded ${attendanceRecords.length} attendance records`);

    console.log('\n✅ DATABASE SEEDED SUCCESSFULLY!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔑 LOGIN CREDENTIALS:');
    console.log('   SuperAdmin : superadmin@kanhadental.com / super123');
    console.log('   Admin      : admin@kanhadental.com      / admin123');
    console.log('   Employee 1 : priya@kanhadental.com      / emp123');
    console.log('   Employee 2 : rahul@kanhadental.com      / emp123');
    console.log('   Employee 3 : anjali@kanhadental.com     / emp123');
    console.log('   User 1     : sneha@gmail.com            / user123');
    console.log('   User 2     : amit@gmail.com             / user123');
    console.log('   (+ 6 more customer accounts, all password: user123)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🎟️  COUPON CODES: WELCOME10, FLAT500, BULK15, FESTIVE20, NEWUSER (EXPIRED50 is expired, for testing)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    console.error(err);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
    process.exit(0);
  }
};

seed();

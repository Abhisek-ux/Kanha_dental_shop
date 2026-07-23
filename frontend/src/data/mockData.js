// ===================== PRODUCTS =====================
export const categories = [
  { id: 'handpieces', name: 'Handpieces & Turbines', icon: '🔧' },
  { id: 'instruments', name: 'Dental Instruments', icon: '🔬' },
  { id: 'materials', name: 'Dental Materials', icon: '🧪' },
  { id: 'ortho', name: 'Orthodontics', icon: '🦷' },
  { id: 'endodontics', name: 'Endodontics', icon: '📍' },
  { id: 'sterilization', name: 'Sterilization', icon: '🧼' },
  { id: 'xray', name: 'X-Ray & Imaging', icon: '📸' },
  { id: 'disposables', name: 'Disposables', icon: '🧤' },
  { id: 'cosmetic', name: 'Cosmetic Dentistry', icon: '✨' },
  { id: 'surgery', name: 'Oral Surgery', icon: '💉' },
];

export const products = [
  {
    id: 'p001', name: 'ProGrip Air Turbine Handpiece', category: 'handpieces',
    price: 4999, mrp: 6500, discount: 23, stock: 45,
    brand: 'NSK', rating: 4.5, reviews: 128,
    image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?w=400&q=80',
    description: 'High-speed air turbine handpiece with 4-hole connection, LED illumination, and smooth rotation for precise cutting.',
    specs: { speed: '380,000 rpm', connection: '4-hole', light: 'LED', weight: '62g' },
    tags: ['bestseller', 'new'],
  },
  {
    id: 'p002', name: 'Composite Resin Kit A2 Shade', category: 'materials',
    price: 1299, mrp: 1800, discount: 28, stock: 120,
    brand: 'GC', rating: 4.7, reviews: 89,
    image: 'https://images.unsplash.com/photo-1576086213369-97a306d36557?w=400&q=80',
    description: 'Light-cured nanofilled composite resin with excellent polishability and color stability.',
    specs: { shade: 'A2', volume: '4g syringe', cure: 'Light cure', type: 'Nanofilled' },
    tags: ['bestseller'],
  },
  {
    id: 'p003', name: 'Orthodontic Bracket Kit MBT', category: 'ortho',
    price: 2199, mrp: 3000, discount: 27, stock: 67,
    brand: 'Ormco', rating: 4.6, reviews: 54,
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80',
    description: 'Standard edgewise MBT prescription brackets with torque and angulation built-in for predictable results.',
    specs: { prescription: 'MBT', slot: '0.022"', material: 'Stainless Steel', qty: '20 brackets' },
    tags: ['new'],
  },
  {
    id: 'p004', name: 'Rotary Endo Files ProTaper', category: 'endodontics',
    price: 899, mrp: 1200, discount: 25, stock: 200,
    brand: 'Dentsply', rating: 4.8, reviews: 213,
    image: 'https://images.unsplash.com/photo-1628771065518-0d82f1938462?w=400&q=80',
    description: 'NiTi rotary files for efficient root canal shaping with progressive taper design.',
    specs: { material: 'NiTi', sizes: 'S1,S2,F1,F2,F3', qty: '6 files', sterilizable: 'Yes' },
    tags: ['bestseller'],
  },
  {
    id: 'p005', name: 'Autoclave Sterilizer 23L', category: 'sterilization',
    price: 28999, mrp: 35000, discount: 17, stock: 12,
    brand: 'Melag', rating: 4.9, reviews: 37,
    image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80',
    description: 'Class B autoclave with 23-liter chamber, fractionated pre-vacuum, and printer for cycle documentation.',
    specs: { capacity: '23L', class: 'Class B', temp: '134°C', pressure: '2.1 bar' },
    tags: ['premium'],
  },
  {
    id: 'p006', name: 'Digital Dental X-Ray Sensor RVG', category: 'xray',
    price: 89999, mrp: 110000, discount: 18, stock: 8,
    brand: 'Carestream', rating: 4.7, reviews: 21,
    image: 'https://images.unsplash.com/photo-1516574187841-cb9cc2ca948b?w=400&q=80',
    description: 'Direct digital radiography sensor with high resolution and instant imaging for faster diagnosis.',
    specs: { resolution: '20 lp/mm', size: '27x36mm', interface: 'USB 3.0', exposure: 'Low dose' },
    tags: ['premium', 'new'],
  },
  {
    id: 'p007', name: 'Nitrile Examination Gloves (Box 100)', category: 'disposables',
    price: 299, mrp: 350, discount: 15, stock: 500,
    brand: 'Ansell', rating: 4.4, reviews: 342,
    image: 'https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&q=80',
    description: 'Powder-free nitrile examination gloves with excellent tactile sensitivity and barrier protection.',
    specs: { material: 'Nitrile', qty: '100 gloves', powderfree: 'Yes', sizes: 'S,M,L,XL' },
    tags: ['bestseller'],
  },
  {
    id: 'p008', name: 'Teeth Whitening Kit Professional', category: 'cosmetic',
    price: 1899, mrp: 2500, discount: 24, stock: 85,
    brand: 'Opalescence', rating: 4.6, reviews: 167,
    image: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=400&q=80',
    description: 'Professional-grade teeth whitening system with 35% carbamide peroxide for in-office use.',
    specs: { concentration: '35%', type: 'Carbamide Peroxide', qty: '4 syringes', shade: 'Up to 8 shades' },
    tags: ['popular'],
  },
  {
    id: 'p009', name: 'Surgical Extraction Forceps Set', category: 'surgery',
    price: 3499, mrp: 4500, discount: 22, stock: 30,
    brand: 'Hu-Friedy', rating: 4.8, reviews: 78,
    image: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=400&q=80',
    description: 'Premium stainless steel extraction forceps set for upper and lower teeth, autoclavable.',
    specs: { material: 'Stainless Steel', qty: '8 pieces', sterilizable: 'Yes', handles: 'Ergonomic' },
    tags: ['premium'],
  },
  {
    id: 'p010', name: 'Dental Impression Alginate 500g', category: 'materials',
    price: 449, mrp: 600, discount: 25, stock: 300,
    brand: '3M', rating: 4.5, reviews: 195,
    image: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=400&q=80',
    description: 'Fast-set alginate impression material with chromatic color change for accurate working models.',
    specs: { weight: '500g', setting: 'Fast Set', color: 'Chromatic', w_p_ratio: '33ml/13.5g' },
    tags: ['bestseller'],
  },
  {
    id: 'p011', name: 'LED Curing Light 1500mW', category: 'instruments',
    price: 3999, mrp: 5500, discount: 27, stock: 55,
    brand: 'VALO', rating: 4.7, reviews: 103,
    image: 'https://images.unsplash.com/photo-1559757175-0eb30cd8c063?w=400&q=80',
    description: 'High-power LED curing light with 1500mW/cm² output for complete cure of all composites.',
    specs: { power: '1500mW/cm²', wavelength: '380-520nm', modes: '3', battery: 'Li-Ion' },
    tags: ['new', 'popular'],
  },
  {
    id: 'p012', name: 'Periodontal Probe PCP 15', category: 'instruments',
    price: 349, mrp: 450, discount: 22, stock: 180,
    brand: 'Hu-Friedy', rating: 4.6, reviews: 89,
    image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=400&q=80',
    description: 'Color-coded periodontal probe with 15mm markings at 3,6,9,12mm for precise pocket depth measurement.',
    specs: { markings: '3,6,9,12,15mm', handle: 'Satin Steel', tip: 'Ball-ended', diameter: '0.5mm' },
    tags: ['bestseller'],
  },
];

// ===================== USERS =====================
export const mockUsers = [
  { id: 'u001', name: 'Admin User', email: 'admin@kanhadental.com', password: 'admin123', role: 'admin', avatar: 'A', phone: '9876543210' },
  { id: 'u002', name: 'Priya Sharma', email: 'priya@kanhadental.com', password: 'emp123', role: 'employee', department: 'Sales', avatar: 'P', phone: '9876543211', salary: 25000, joiningDate: '2023-01-15' },
  { id: 'u003', name: 'Rahul Verma', email: 'rahul@kanhadental.com', password: 'emp123', role: 'employee', department: 'Billing', avatar: 'R', phone: '9876543212', salary: 22000, joiningDate: '2023-03-20' },
  { id: 'u004', name: 'Dr. Sneha Patel', email: 'sneha@gmail.com', password: 'user123', role: 'user', avatar: 'S', phone: '9876543213', address: { street: 'MG Road', city: 'Cuttack', state: 'Odisha', pin: '753001' } },
  { id: 'u005', name: 'Dr. Amit Das', email: 'amit@gmail.com', password: 'user123', role: 'user', avatar: 'A', phone: '9876543214', address: { street: 'Station Road', city: 'Bhubaneswar', state: 'Odisha', pin: '751001' } },
];

// ===================== ORDERS =====================
export const mockOrders = [
  { id: 'ORD-2024-001', userId: 'u004', items: [{ productId: 'p001', qty: 2, price: 4999 }, { productId: 'p007', qty: 5, price: 299 }], total: 11493, status: 'delivered', date: '2024-01-15', paymentMethod: 'UPI', address: 'MG Road, Cuttack' },
  { id: 'ORD-2024-002', userId: 'u005', items: [{ productId: 'p004', qty: 3, price: 899 }], total: 2697, status: 'shipped', date: '2024-01-18', paymentMethod: 'Card', address: 'Station Road, Bhubaneswar' },
  { id: 'ORD-2024-003', userId: 'u004', items: [{ productId: 'p002', qty: 10, price: 1299 }], total: 12990, status: 'processing', date: '2024-01-20', paymentMethod: 'COD', address: 'MG Road, Cuttack' },
  { id: 'ORD-2024-004', userId: 'u005', items: [{ productId: 'p011', qty: 1, price: 3999 }, { productId: 'p012', qty: 5, price: 349 }], total: 5744, status: 'delivered', date: '2024-01-22', paymentMethod: 'UPI', address: 'Station Road, Bhubaneswar' },
  { id: 'ORD-2024-005', userId: 'u004', items: [{ productId: 'p008', qty: 2, price: 1899 }], total: 3798, status: 'delivered', date: '2024-02-01', paymentMethod: 'Card', address: 'MG Road, Cuttack' },
  { id: 'ORD-2024-006', userId: 'u005', items: [{ productId: 'p010', qty: 4, price: 449 }, { productId: 'p007', qty: 3, price: 299 }], total: 2693, status: 'delivered', date: '2024-02-05', paymentMethod: 'UPI', address: 'Station Road, Bhubaneswar' },
];

// ===================== ATTENDANCE =====================
export const mockAttendance = [
  { id: 'att001', userId: 'u002', date: '2024-01-15', checkIn: '09:02', checkOut: '18:05', status: 'present' },
  { id: 'att002', userId: 'u003', date: '2024-01-15', checkIn: '09:15', checkOut: '18:00', status: 'present' },
  { id: 'att003', userId: 'u002', date: '2024-01-16', checkIn: null, checkOut: null, status: 'absent' },
  { id: 'att004', userId: 'u003', date: '2024-01-16', checkIn: '09:30', checkOut: '17:45', status: 'present' },
  { id: 'att005', userId: 'u002', date: '2024-01-17', checkIn: '10:00', checkOut: '18:00', status: 'late' },
];

// ===================== SALES DATA =====================
export const salesData = {
  daily: [
    { date: 'Mon', revenue: 12400, orders: 8, profit: 3720 },
    { date: 'Tue', revenue: 18500, orders: 12, profit: 5550 },
    { date: 'Wed', revenue: 9800, orders: 6, profit: 2940 },
    { date: 'Thu', revenue: 22000, orders: 15, profit: 6600 },
    { date: 'Fri', revenue: 31200, orders: 21, profit: 9360 },
    { date: 'Sat', revenue: 28900, orders: 19, profit: 8670 },
    { date: 'Sun', revenue: 15600, orders: 10, profit: 4680 },
  ],
  weekly: [
    { week: 'W1 Jan', revenue: 98500, orders: 67, profit: 29550 },
    { week: 'W2 Jan', revenue: 112000, orders: 78, profit: 33600 },
    { week: 'W3 Jan', revenue: 89000, orders: 59, profit: 26700 },
    { week: 'W4 Jan', revenue: 134000, orders: 92, profit: 40200 },
    { week: 'W1 Feb', revenue: 145000, orders: 98, profit: 43500 },
    { week: 'W2 Feb', revenue: 128000, orders: 85, profit: 38400 },
    { week: 'W3 Feb', revenue: 156000, orders: 104, profit: 46800 },
    { week: 'W4 Feb', revenue: 142000, orders: 95, profit: 42600 },
  ],
  monthly: [
    { month: 'Jan', revenue: 433500, orders: 296, profit: 130050 },
    { month: 'Feb', revenue: 571000, orders: 382, profit: 171300 },
    { month: 'Mar', revenue: 498000, orders: 334, profit: 149400 },
    { month: 'Apr', revenue: 612000, orders: 411, profit: 183600 },
    { month: 'May', revenue: 589000, orders: 395, profit: 176700 },
    { month: 'Jun', revenue: 645000, orders: 433, profit: 193500 },
    { month: 'Jul', revenue: 701000, orders: 470, profit: 210300 },
    { month: 'Aug', revenue: 678000, orders: 455, profit: 203400 },
    { month: 'Sep', revenue: 723000, orders: 485, profit: 216900 },
    { month: 'Oct', revenue: 798000, orders: 536, profit: 239400 },
    { month: 'Nov', revenue: 856000, orders: 575, profit: 256800 },
    { month: 'Dec', revenue: 934000, orders: 628, profit: 280200 },
  ],
  yearly: [
    { year: '2021', revenue: 4200000, orders: 2800, profit: 1260000 },
    { year: '2022', revenue: 5800000, orders: 3900, profit: 1740000 },
    { year: '2023', revenue: 7200000, orders: 4820, profit: 2160000 },
    { year: '2024', revenue: 8038500, orders: 5404, profit: 2411550 },
  ],
  topProducts: [
    { name: 'Nitrile Gloves', revenue: 149500, units: 500 },
    { name: 'Composite Resin Kit', revenue: 129900, units: 100 },
    { name: 'ProGrip Handpiece', revenue: 99980, units: 20 },
    { name: 'Rotary Endo Files', revenue: 89100, units: 99 },
    { name: 'LED Curing Light', revenue: 79980, units: 20 },
  ],
  categoryRevenue: [
    { name: 'Materials', value: 35 },
    { name: 'Handpieces', value: 22 },
    { name: 'Instruments', value: 18 },
    { name: 'Disposables', value: 12 },
    { name: 'Others', value: 13 },
  ],
};

export const banners = [
  { id: 1, title: 'Premium Dental Handpieces', subtitle: 'Up to 30% off on NSK & W&H brands', cta: 'Shop Now', bg: 'from-sky-600 to-teal-500', category: 'handpieces' },
  { id: 2, title: 'Complete Orthodontic Solutions', subtitle: 'Brackets, wires, and accessories — all in one place', cta: 'Explore', bg: 'from-violet-600 to-purple-500', category: 'ortho' },
  { id: 3, title: 'Sterilization Equipment Sale', subtitle: 'Class B Autoclaves starting ₹28,999', cta: 'View Deals', bg: 'from-emerald-600 to-teal-500', category: 'sterilization' },
];

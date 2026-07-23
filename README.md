# 🦷 Kanha Dental Shop — Complete E-Commerce Platform

A full-stack dental supplies e-commerce platform with **advanced RBAC**, **bulk pricing**, **inventory management**, and **sales analytics**.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

---

## 🚀 Features

### 🎯 Core Functionality
- **Full E-Commerce Flow** — Browse products, add to cart, checkout, order tracking
- **Role-Based Access Control (RBAC)** — 4 role levels with hierarchical permissions
- **Quantity-Based Pricing** — Admin sets bulk discounts (buy more, pay less per unit)
- **Inventory Management** — Real-time stock tracking, low stock alerts
- **Walk-in Billing** — POS system for in-store sales with invoice generation
- **Attendance System** — Employee check-in/out with auto-status (present/late)
- **Sales Analytics** — Daily/weekly/monthly/yearly reports with charts

### 👥 Role Hierarchy

| Role | Level | Permissions |
|------|-------|------------|
| **SuperAdmin** 👑 | 4 | Full system access, manage admins, system settings, role assignment |
| **Admin** 🛡️ | 3 | Manage products, orders, employees, billing, reports, inventory |
| **Employee** 👷 | 2 | Mark attendance, create bills, update order status |
| **Customer** 👤 | 1 | Browse products, place orders, manage profile, wishlist |

---

## 📦 Tech Stack

### Frontend
- **React 18** with Vite
- **React Router** for navigation
- **Tailwind CSS** for styling
- **Recharts** for data visualization
- **React Hot Toast** for notifications
- **Lucide React** for icons

### Backend
- **Node.js** with Express
- **MongoDB** (Mongoose ODM)
- **JWT** authentication
- **bcryptjs** for password hashing
- **CORS** enabled for frontend

---

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+ and npm
- MongoDB (local or Atlas)
- Git

### 1. Clone Repository
```bash
git clone https://github.com/yourusername/kanha-dental.git
cd kanha-dental
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file (copy from `.env.example`):
```bash
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/kanha_dental
# Or for MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/kanha_dental

JWT_SECRET=your_super_secret_key_change_this_in_production
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

**Seed Database** (demo data):
```bash
npm run seed
```

**Start Backend**:
```bash
npm run dev
```
Backend runs on `http://localhost:5000`

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```

Create `.env` file:
```bash
cp .env.example .env
```

Edit `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```

**Start Frontend**:
```bash
npm run dev
```
Frontend runs on `http://localhost:5173`

---

## 🔑 Demo Credentials

After running `npm run seed`, use these credentials:

| Role | Email | Password | Features |
|------|-------|----------|----------|
| 👑 **SuperAdmin** | superadmin@kanhadental.com | super123 | All access + system settings |
| 🛡️ **Admin** | admin@kanhadental.com | admin123 | Store management |
| 👷 **Employee 1** | priya@kanhadental.com | emp123 | Attendance + Billing |
| 👷 **Employee 2** | rahul@kanhadental.com | emp123 | Attendance + Billing |
| 👤 **Customer 1** | sneha@gmail.com | user123 | Shopping |
| 👤 **Customer 2** | amit@gmail.com | user123 | Shopping |

---

## 📂 Project Structure

```
kanha-dental/
├── backend/
│   ├── src/
│   │   ├── controllers/          # Business logic
│   │   │   ├── auth.controller.js
│   │   │   ├── product.controller.js
│   │   │   ├── order.controller.js
│   │   │   ├── user.controller.js
│   │   │   ├── attendance.controller.js
│   │   │   ├── report.controller.js
│   │   │   └── billing.controller.js
│   │   ├── models/                # MongoDB schemas
│   │   │   ├── User.model.js
│   │   │   ├── Product.model.js
│   │   │   ├── Order.model.js
│   │   │   ├── Attendance.model.js
│   │   │   └── Review.model.js
│   │   ├── routes/                # API routes
│   │   ├── middleware/            # Auth & validation
│   │   ├── utils/                 # Helpers & seed
│   │   ├── config/                # Database config
│   │   └── server.js              # Express app
│   ├── package.json
│   └── .env.example
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/            # Navbar, Footer, Layouts
│   │   │   ├── common/            # Modal, Table, Badge
│   │   │   └── admin/             # Admin components
│   │   ├── pages/
│   │   │   ├── user/              # Customer pages
│   │   │   ├── admin/             # Admin pages
│   │   │   ├── employee/          # Employee pages
│   │   │   └── superadmin/        # SuperAdmin pages
│   │   ├── context/               # React Context (Auth, Cart, Store)
│   │   ├── services/              # API service layer
│   │   ├── data/                  # Mock data
│   │   ├── App.jsx                # Routes
│   │   └── main.jsx               # Entry point
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── .env.example
│
└── README.md
```

---

## ✨ Key Features Explained

### 1. 💰 Quantity-Based Pricing (Bulk Discounts)

Admin can set tiered pricing where **more quantity = lower unit price**:

**Example:**
```
Product: Nitrile Gloves
Base Price: ₹350 per box

Bulk Pricing Tiers:
• 1-9 boxes   → ₹350/box
• 10-49 boxes → ₹320/box (9% off)
• 50+ boxes   → ₹280/box (20% off)
```

**How it works:**
1. Admin goes to **Products → [Product] → Bulk Pricing** button
2. Sets min/max quantity ranges and unit prices
3. Customers automatically get best price based on cart quantity
4. Cart shows savings: "Saved ₹210 with bulk pricing"

**API Endpoint:**
```javascript
PUT /api/products/:id/bulk-pricing
Body: {
  tiers: [
    { minQty: 10, maxQty: 49, price: 320 },
    { minQty: 50, maxQty: null, price: 280 }
  ]
}
```

### 2. 📊 Price History Tracking

Every price change is logged with:
- Old price → New price
- Who changed it (admin name)
- When it changed (timestamp)
- Reason/note

Admin can view full price history timeline with charts.

### 3. 🏪 Walk-in Billing (POS)

For in-store customers:
- Search products by name/barcode
- Add to bill cart
- Enter customer name/phone
- Select payment method (Cash/UPI/Card)
- **Auto-deducts stock**
- **Generates invoice** with order ID
- Print-ready invoice HTML

### 4. 🕐 Attendance System

Employees can:
- **Check-in** → Auto-marks "Present" if before 9:15 AM, "Late" after
- **Check-out** → Records end time
- View monthly summary (Present: 22, Late: 3, Absent: 1)

Admin can:
- Manually mark attendance for any employee
- View all attendance records filtered by date/employee
- Export attendance data

### 5. 📈 Sales Analytics

Daily/Weekly/Monthly/Yearly reports with:
- **Revenue & Profit** (30% margin assumed)
- **Growth %** compared to previous period
- **Charts:** Area (revenue), Bar (orders), Pie (category %)
- **Top Products** by revenue
- **CSV Export** for external analysis

---

## 🔐 Security Features

- ✅ **JWT Authentication** with secure token storage
- ✅ **Password Hashing** with bcrypt (12 rounds)
- ✅ **Role-Based Access Control** (hierarchical permissions)
- ✅ **Protected Routes** (frontend + backend validation)
- ✅ **CORS** configured for allowed origins
- ✅ **Input Validation** on all endpoints
- ✅ **SQL Injection Protection** (NoSQL with Mongoose)

---

## 🌐 API Endpoints

### Authentication
```
POST   /api/auth/register          # Register new user
POST   /api/auth/login             # Login (returns JWT)
GET    /api/auth/me                # Get current user
PUT    /api/auth/update-profile    # Update profile
PUT    /api/auth/change-password   # Change password
POST   /api/auth/create-admin      # Create admin (superadmin only)
```

### Products
```
GET    /api/products                    # Get all products (public)
GET    /api/products/:id                # Get single product
GET    /api/products/:id/calculate-price?qty=10  # Calculate bulk price
GET    /api/products/admin/all          # Admin view (includes inactive)
POST   /api/products                    # Create product (admin)
POST   /api/products/bulk               # Bulk create (max 500)
PUT    /api/products/:id                # Update product
PUT    /api/products/:id/bulk-pricing   # Set bulk pricing tiers
PATCH  /api/products/:id/price          # Update price (logs history)
PATCH  /api/products/:id/stock          # Update stock
DELETE /api/products/:id                # Soft delete
GET    /api/products/:id/price-history  # Price change log
```

### Orders
```
POST   /api/orders                 # Place order (deducts stock)
GET    /api/orders/my              # User's orders
GET    /api/orders                 # All orders (admin)
GET    /api/orders/:id             # Single order
PATCH  /api/orders/:id/status      # Update status (restores stock on cancel)
DELETE /api/orders/:id             # Delete (superadmin only)
```

### Users
```
GET    /api/users                  # All users (admin)
GET    /api/users/employees        # Employees only
GET    /api/users/:id              # User details + order stats
POST   /api/users                  # Create user (admin)
PUT    /api/users/:id              # Update user
PATCH  /api/users/:id/role         # Change role (superadmin only)
PATCH  /api/users/:id/toggle-active # Activate/deactivate
DELETE /api/users/:id              # Delete (superadmin, cannot delete superadmin)
```

### Attendance
```
POST   /api/attendance/check-in    # Employee check-in
POST   /api/attendance/check-out   # Employee check-out
GET    /api/attendance/my          # Own attendance history
GET    /api/attendance             # All records (admin)
POST   /api/attendance/mark        # Manual mark (admin)
GET    /api/attendance/summary/:userId  # Monthly summary
```

### Reports
```
GET    /api/reports/summary?period=monthly    # KPIs + growth
GET    /api/reports/chart?period=monthly      # Chart data
GET    /api/reports/top-products?limit=10     # Best sellers
GET    /api/reports/category-revenue          # Revenue by category
```

### Billing
```
POST   /api/billing                # Create walk-in bill
GET    /api/billing/today          # Today's bills
GET    /api/billing/:id            # Bill details
```

---

## 🎨 UI Components

### Reusable Components
- **Modal** — Responsive modal with sizes (sm/md/lg/xl)
- **Table** — Data table with loading skeleton
- **StatCard** — Dashboard stat card with icon, value, change %
- **Badge** — Status badges with color mapping
- **ConfirmDialog** — Confirm delete/action dialogs
- **SearchBar** — Search input with clear button

### Admin Components
- **PriceHistoryModal** — Timeline + chart of price changes
- **UpdatePriceModal** — Update product price with note
- **BulkPricingModal** — Set quantity-based pricing tiers
- **BulkProductUpload** — Manual entry or CSV upload (max 500)

---

## 📱 Responsive Design

- ✅ Mobile-first Tailwind CSS
- ✅ Collapsible sidebar on mobile
- ✅ Touch-friendly buttons (min 44px)
- ✅ Optimized for tablets and desktops
- ✅ Smooth animations and transitions

---

## 🚢 Deployment

### Backend (Render/Railway/Heroku)
1. Push code to GitHub
2. Create new Web Service
3. Set environment variables (`.env` values)
4. Deploy from `main` branch
5. Update `FRONTEND_URL` in env

### Frontend (Vercel/Netlify)
1. Connect GitHub repo
2. Build command: `npm run build`
3. Output directory: `dist`
4. Set `VITE_API_URL` to backend URL
5. Deploy

### MongoDB Atlas
1. Create cluster at mongodb.com/atlas
2. Create database user
3. Whitelist IP (0.0.0.0/0 for development)
4. Get connection string
5. Update `MONGODB_URI` in backend `.env`

---

## 🔧 Development Scripts

### Backend
```bash
npm run dev        # Start with nodemon (auto-reload)
npm start          # Production start
npm run seed       # Seed demo data
```

### Frontend
```bash
npm run dev        # Start dev server
npm run build      # Production build
npm run preview    # Preview production build
```

---

## 📊 Database Schema

### User
```javascript
{
  name, email, password (hashed), phone, avatar,
  role: 'superadmin' | 'admin' | 'employee' | 'user',
  department, salary, joiningDate, isActive,
  address: { street, city, state, pin }
}
```

### Product
```javascript
{
  name, brand, category, description,
  price, mrp, discount (auto-calculated),
  stock, images, specs, tags,
  rating, reviews, isFeatured,
  bulkPricing: [{ minQty, maxQty, price, discount }],
  priceHistory: [{ price, mrp, changedBy, changedAt, note }],
  createdBy, updatedBy
}
```

### Order
```javascript
{
  orderId (auto), user, customerName, customerPhone, isWalkIn,
  items: [{ product, name, price, qty, total }],
  address, subtotal, gst (18%), shipping, total,
  paymentMethod, paymentStatus, status,
  billedBy, invoiceNo
}
```

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check MongoDB is running
sudo systemctl status mongod  # Linux
brew services list             # Mac

# Verify .env file exists
ls -la | grep .env

# Check port 5000 is free
lsof -i :5000
```

### Frontend API errors
```bash
# Verify backend is running
curl http://localhost:5000/api/health

# Check VITE_API_URL in .env
cat .env | grep VITE_API_URL

# Clear browser localStorage
# Open DevTools → Application → Local Storage → Clear All
```

### Seed script fails
```bash
# Drop database and retry
mongo kanha_dental --eval "db.dropDatabase()"
npm run seed
```

---

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

---

## 📄 License

MIT License - see LICENSE file for details

---

## 👨‍💻 Author

**Kanha Dental Development Team**

- GitHub: [@yourusername](https://github.com/yourusername)
- Email: dev@kanhadental.com

---

## 🙏 Acknowledgments

- **Unsplash** for product images
- **Lucide Icons** for beautiful icons
- **Tailwind CSS** for utility-first styling
- **Recharts** for data visualization

---

## 📞 Support

Need help? Contact us:
- 📧 Email: support@kanhadental.com
- 💬 Discord: [Join Server](https://discord.gg/yourinvite)
- 📖 Docs: [docs.kanhadental.com](https://docs.kanhadental.com)

---

**⭐ If you find this project helpful, please star the repo!**
#   K a n h a _ d e n t a l _ s h o p  
 
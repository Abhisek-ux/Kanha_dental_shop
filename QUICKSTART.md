# ⚡ Kanha Dental Shop — Quick Start Guide

Get up and running in **5 minutes**!

---

## 🎯 What You'll Get

A fully functional dental e-commerce platform with:
- 🦷 15 demo products across 10 categories
- 👥 8 user accounts (superadmin, admin, employees, customers)
- 📦 Sample orders and billing history
- 📊 Pre-populated sales data
- 🕐 Attendance records for past week

---

## 🚀 5-Minute Setup

### Prerequisites
```bash
✅ Node.js 18+ installed
✅ MongoDB running (local or Atlas)
✅ Git installed
```

### Step 1: Clone & Install (2 min)
```bash
# Clone repository
git clone https://github.com/yourusername/kanha-dental.git
cd kanha-dental

# Backend setup
cd backend
npm install
cp .env.example .env

# Frontend setup
cd ../frontend
npm install
cp .env.example .env
```

### Step 2: Configure Environment (1 min)

**Backend `.env`** (use defaults for local dev):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/kanha_dental
JWT_SECRET=kanha_dental_dev_secret_key_123456789
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

**Frontend `.env`** (already correct):
```env
VITE_API_URL=http://localhost:5000/api
```

### Step 3: Seed Database (30 sec)
```bash
cd backend
npm run seed
```

**Output:**
```
✅ Connected to MongoDB
🗑  Cleared existing data
👥 Seeded 8 users
📦 Seeded 15 products
🛒 Seeded 3 orders
🕐 Seeded 14 attendance records

✅ DATABASE SEEDED SUCCESSFULLY!

🔑 LOGIN CREDENTIALS:
   SuperAdmin : superadmin@kanhadental.com / super123
   Admin      : admin@kanhadental.com      / admin123
   Employee 1 : priya@kanhadental.com      / emp123
   Customer 1 : sneha@gmail.com            / user123
```

### Step 4: Start Development Servers (1 min)

**Terminal 1 — Backend:**
```bash
cd backend
npm run dev
```
✅ Backend running on http://localhost:5000

**Terminal 2 — Frontend:**
```bash
cd frontend
npm run dev
```
✅ Frontend running on http://localhost:5173

### Step 5: Login & Explore (30 sec)

Open http://localhost:5173

**Quick Login:**
- Click any demo account button on login page
- OR manually enter credentials from seed output

---

## 🎮 Try These Features

### As Customer (sneha@gmail.com / user123)
1. Browse products → Add to cart
2. View product details → See **bulk pricing tiers**
3. Increase quantity → Watch price change
4. Checkout → Place order
5. View orders → Track status

### As Admin (admin@kanhadental.com / admin123)
1. **Dashboard** → View sales charts
2. **Products** → Click any product → **Bulk Pricing** button
   - Set tiers: 10-49 units @ ₹320, 50+ @ ₹280
   - Save
3. **Products** → **Price History** button → See timeline
4. **Bulk Upload** → Add multiple products (manual or CSV)
5. **Billing** → Create walk-in bill
6. **Reports** → View daily/weekly/monthly sales

### As Employee (priya@kanhadental.com / emp123)
1. **Dashboard** → See live clock
2. **Attendance** → Check-in (auto-marks present/late)
3. **Billing** → Create customer bill
4. **Orders** → Update order status

### As SuperAdmin (superadmin@kanhadental.com / super123)
1. **Dashboard** → System health overview
2. **Role Management** → Change user roles
3. **Settings** → Create new admin account
4. **Users** → Activate/deactivate accounts
5. Full access to all admin features

---

## 📁 Project Structure

```
kanha-dental/
├── backend/               # Node.js API
│   ├── src/
│   │   ├── controllers/   # Business logic (7 files)
│   │   ├── models/        # Database schemas (5 files)
│   │   ├── routes/        # API endpoints (7 files)
│   │   ├── middleware/    # Auth & validation
│   │   ├── utils/         # Helpers + seed script
│   │   └── server.js      # Express app
│   └── package.json
│
├── frontend/              # React app
│   ├── src/
│   │   ├── components/    # Reusable UI
│   │   ├── pages/         # Route components
│   │   ├── context/       # State management
│   │   ├── services/      # API calls
│   │   └── App.jsx        # Router
│   └── package.json
│
└── README.md             # Full documentation
```

---

## 🔑 All Demo Accounts

| Role | Email | Password | What You Can Do |
|------|-------|----------|-----------------|
| 👑 **SuperAdmin** | superadmin@kanhadental.com | super123 | Everything + system settings |
| 🛡️ **Admin** | admin@kanhadental.com | admin123 | Manage store, set prices |
| 👷 **Employee 1** | priya@kanhadental.com | emp123 | Billing, attendance |
| 👷 **Employee 2** | rahul@kanhadental.com | emp123 | Billing, attendance |
| 👤 **Customer 1** | sneha@gmail.com | user123 | Shopping |
| 👤 **Customer 2** | amit@gmail.com | user123 | Shopping |

---

## 🎯 Key Features to Test

### 💰 Bulk Pricing (NEW!)
1. Login as admin
2. Products → Any product → **Bulk Pricing** button
3. Add tier: Min 10, Max 49, Price ₹320
4. Add tier: Min 50, Price ₹280
5. Save
6. Logout → Login as customer
7. View that product → See tiers
8. Add 15 units → See active tier (₹320)
9. Add to cart → See savings

### 📊 Price History
1. Login as admin
2. Products → Any product → **Update Price** button
3. Change price, add note "Seasonal discount"
4. Click **Price History** → See timeline

### 📤 Bulk Upload
1. Admin → **Bulk Upload**
2. Manual: Add 3 rows → Fill details → Save
3. CSV: Download template → Edit → Upload

### 🏪 Walk-in Billing
1. Login as employee
2. Billing → Search product → Add to cart
3. Enter customer name/phone
4. Select payment → Create bill
5. Print invoice

---

## 🐛 Troubleshooting

### Backend won't start
```bash
# Check MongoDB is running
# Mac:
brew services start mongodb-community

# Linux:
sudo systemctl start mongod

# Windows:
net start MongoDB
```

### Port already in use
```bash
# Kill process on port 5000
# Mac/Linux:
lsof -ti:5000 | xargs kill -9

# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### Frontend shows errors
```bash
# Clear browser cache
# Open DevTools → Application → Clear storage

# Restart frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
npm run dev
```

### Database seed fails
```bash
# Drop database and retry
mongo kanha_dental --eval "db.dropDatabase()"
npm run seed
```

---

## 📚 Next Steps

### Learn More
- **README.md** — Full setup guide
- **API_DOCS.md** — API reference
- **FEATURES.md** — Complete feature list
- **DEPLOYMENT.md** — Production deployment

### Customize
1. Update shop name in frontend
2. Add your products via bulk upload
3. Configure shipping rates
4. Set up payment gateway
5. Customize email templates

### Deploy
1. MongoDB Atlas (free tier)
2. Render (backend)
3. Vercel (frontend)
4. See DEPLOYMENT.md for details

---

## 💡 Pro Tips

### Development
```bash
# Run both servers in one terminal
npm install -g concurrently
# Add to root package.json scripts:
"dev": "concurrently \"cd backend && npm run dev\" \"cd frontend && npm run dev\""
```

### Testing
```bash
# Test API with curl
curl http://localhost:5000/api/products

# Test authentication
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@kanhadental.com","password":"admin123"}'
```

### Database
```bash
# View database in MongoDB Compass
mongodb://localhost:27017/kanha_dental

# Export data
mongoexport --db=kanha_dental --collection=products --out=products.json

# Import data
mongoimport --db=kanha_dental --collection=products --file=products.json
```

---

## 🎨 Customization Ideas

### Branding
- Change "Kanha Dental" to your shop name
- Update logo and colors in Tailwind config
- Add your contact info in footer

### Features
- Add product reviews UI
- Integrate payment gateway
- Add email notifications
- Create mobile app (React Native)
- Add wishlist sync with backend

### Business Rules
- Adjust GST rate (currently 18%)
- Modify free shipping threshold (₹2000)
- Change late attendance time (9:15 AM)
- Update profit margin (30%)

---

## 📞 Need Help?

**Common Questions:**

**Q: Can I use PostgreSQL instead of MongoDB?**
A: This project uses MongoDB. You'd need to rewrite models with Sequelize/TypeORM for PostgreSQL.

**Q: How do I add more products?**
A: Use Bulk Upload (CSV) or manually via Admin panel.

**Q: Can customers create accounts?**
A: Yes! Click Register on login page.

**Q: How do I reset the database?**
A: Run `npm run seed` again (drops and recreates).

**Q: Is this production-ready?**
A: Yes! Just configure environment variables and deploy (see DEPLOYMENT.md).

---

## ✅ Quick Checklist

After setup, verify:
- [ ] Backend running on port 5000
- [ ] Frontend running on port 5173
- [ ] Can login with all demo accounts
- [ ] Can browse products
- [ ] Can add to cart
- [ ] Can see bulk pricing tiers
- [ ] Admin can manage products
- [ ] Admin can set bulk pricing
- [ ] Employee can check-in
- [ ] Reports show data

---

**🎉 You're all set! Start building your dental e-commerce empire!**

**Next:** Explore the admin panel to see all features in action.

**Deploy:** When ready, follow DEPLOYMENT.md to go live.

**Questions?** Check README.md or create a GitHub issue.

import 'dotenv/config.js';

import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import morgan from 'morgan';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import mongoSanitize from 'express-mongo-sanitize';
import { connectDB } from './config/db.js';
import { initializeSocket } from './config/socket.js';
import { verifyEmailConnection } from './utils/email.js';

// Routes
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import orderRoutes from './routes/order.routes.js';
import userRoutes from './routes/user.routes.js';
import attendanceRoutes from './routes/attendance.routes.js';
import reportRoutes from './routes/report.routes.js';
import billingRoutes from './routes/billing.routes.js';
import paymentRoutes from './routes/payment.routes.js';
import reviewRoutes from './routes/review.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import otpRoutes from './routes/otp.routes.js';
import couponRoutes from './routes/coupon.routes.js';
import newsletterRoutes from './routes/newsletter.routes.js';
import activityLogRoutes from './routes/activityLog.routes.js';
import addressRoutes from './routes/address.routes.js';
import questionRoutes from './routes/question.routes.js';
import returnRequestRoutes from './routes/returnRequest.routes.js';
import cartRoutes from './routes/cart.routes.js';
import supplierRoutes from './routes/supplier.routes.js';
import purchaseOrderRoutes from './routes/purchaseOrder.routes.js';
import { startAbandonedCartJob } from './utils/abandonedCartJob.js';
import Product from './models/Product.model.js';

const app = express();
const server = createServer(app);
const PORT = Number(process.env.PORT) || 5000;

const getAllowedOrigins = () => {
  const configuredOrigins = [process.env.FRONTEND_URL, process.env.CORS_ORIGIN]
    .flatMap(value => (value || '').split(',').map(item => item.trim()).filter(Boolean));

  return Array.from(new Set([...configuredOrigins, 'http://localhost:5173', 'http://localhost:3000']));
};

// Only run these startup side effects when server.js is executed directly
// (e.g. `node src/server.js`) — not when it's imported, such as by the test
// suite, which connects to its own in-memory database and doesn't need a
// real socket server or the background reminder job running.
const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isMainModule) {
  connectDB();
  initializeSocket(server);
  verifyEmailConnection().catch(err => console.log('⚠️  Email server not configured'));
}

// Middleware
app.use(helmet());
app.use(cors({
  origin: (origin, callback) => {
    const allowedOrigins = getAllowedOrigins();

    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error('Not allowed by CORS'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());
if (process.env.NODE_ENV === 'development') app.use(morgan('dev'));

// Rate limiting — general API + stricter on auth/OTP endpoints
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests. Please try again later.' },
});
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many attempts. Please try again in 15 minutes.' },
});
app.use('/api', generalLimiter);
app.use('/api/auth/login', authLimiter);
app.use('/api/auth/verify-2fa', authLimiter);
app.use('/api/auth/register', authLimiter);
app.use('/api/auth/forgot-password', authLimiter);
app.use('/api/auth/reset-password', authLimiter);
app.use('/api/otp', authLimiter);

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', message: 'Kanha Dental API running', timestamp: new Date() }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/billing', billingRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/otp', otpRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/activity-logs', activityLogRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/returns', returnRequestRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/purchase-orders', purchaseOrderRoutes);

// Dynamically generated sitemap covering every active product — kept in sync
// with the catalog automatically, unlike a static sitemap file. Reference
// this from the main frontend sitemap (or robots.txt) as an additional
// <sitemap> entry once both are served under the same public domain.
app.get('/sitemap-products.xml', async (req, res) => {
  try {
    const products = await Product.find({ isActive: true }).select('_id updatedAt').lean();
    const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const urls = products.map(p =>
      `  <url><loc>${baseUrl}/products/${p._id}</loc><lastmod>${new Date(p.updatedAt).toISOString().split('T')[0]}</lastmod><changefreq>weekly</changefreq><priority>0.7</priority></url>`
    ).join('\n');

    res.set('Content-Type', 'application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
  } catch (err) {
    res.status(500).send('Error generating sitemap');
  }
});

// 404 handler
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error',
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
  });
});

const startServer = (port) => {
  server.listen(port, () => {
    console.log(`\n🦷 Kanha Dental Server running on port ${port}`);
    console.log(`🔗 API: http://localhost:${port}/api`);
    console.log(`🔌 Socket.io: Enabled`);
    console.log(`🌿 Environment: ${process.env.NODE_ENV}\n`);
    startAbandonedCartJob();
  });

  server.on('error', (error) => {
    if (error.code === 'EADDRINUSE') {
      const nextPort = port + 1;
      console.log(`⚠️ Port ${port} is busy. Trying ${nextPort}...`);
      server.removeAllListeners('error');
      startServer(nextPort);
    } else {
      console.error('❌ Failed to start server:', error);
      process.exit(1);
    }
  });
};

if (isMainModule) {
  startServer(PORT);
}

export default app;

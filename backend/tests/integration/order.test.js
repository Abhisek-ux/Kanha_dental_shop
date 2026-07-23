import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import request from 'supertest';
import app from '../../src/server.js';
import { connectTestDB, disconnectTestDB, clearTestDB } from '../helpers/testDb.js';
import Product from '../../src/models/Product.model.js';

beforeAll(connectTestDB);
afterAll(disconnectTestDB);
afterEach(clearTestDB);

const registerAndLogin = async (overrides = {}) => {
  const email = overrides.email || `buyer${Date.now()}@example.com`;
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test Buyer', email, password: 'password123', phone: '9876500000', ...overrides,
  });
  return { token: res.body.token, user: res.body.user };
};

describe('POST /api/orders — bulk pricing integrity', () => {
  it('charges the flat price when the order quantity is below any bulk tier', async () => {
    const product = await Product.create({
      name: 'Dental Bib (No Tier Test)', brand: 'TestBrand', category: 'disposables',
      price: 100, mrp: 120, stock: 500,
      bulkPricing: [{ minQty: 50, maxQty: null, price: 80 }],
    });
    const { token } = await registerAndLogin();

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), qty: 5 }],
        address: { name: 'Test Buyer', phone: '9876500000', street: '1 Test St', city: 'Cuttack', state: 'Odisha', pin: '753001' },
        paymentMethod: 'COD',
      });

    expect(res.status).toBe(201);
    const item = res.body.order.items[0];
    expect(item.price).toBe(100); // flat price, tier not reached
    expect(item.total).toBe(500);
  });

  it('applies the bulk-discounted price when the order quantity crosses into a tier — regression test for the pricing bug fixed this session', async () => {
    const product = await Product.create({
      name: 'Dental Bib (Tier Test)', brand: 'TestBrand', category: 'disposables',
      price: 100, mrp: 120, stock: 500,
      bulkPricing: [{ minQty: 50, maxQty: null, price: 80 }],
    });
    const { token } = await registerAndLogin();

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), qty: 50 }],
        address: { name: 'Test Buyer', phone: '9876500000', street: '1 Test St', city: 'Cuttack', state: 'Odisha', pin: '753001' },
        paymentMethod: 'COD',
      });

    expect(res.status).toBe(201);
    const item = res.body.order.items[0];
    // This is the exact assertion that would have caught the original bug:
    // the backend was recalculating with flat price (100 * 50 = 5000)
    // instead of the bulk tier price (80 * 50 = 4000).
    expect(item.price).toBe(80);
    expect(item.total).toBe(4000);
    expect(res.body.order.subtotal).toBe(4000);
  });

  it('rejects an order when requested quantity exceeds available stock', async () => {
    const product = await Product.create({
      name: 'Low Stock Item', brand: 'TestBrand', category: 'disposables',
      price: 50, mrp: 60, stock: 3,
    });
    const { token } = await registerAndLogin();

    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${token}`)
      .send({
        items: [{ product: product._id.toString(), qty: 10 }],
        address: { name: 'Test Buyer', phone: '9876500000', street: '1 Test St', city: 'Cuttack', state: 'Odisha', pin: '753001' },
        paymentMethod: 'COD',
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('rejects guest checkout without a name, phone, and email', async () => {
    const product = await Product.create({
      name: 'Guest Test Item', brand: 'TestBrand', category: 'disposables',
      price: 50, mrp: 60, stock: 10,
    });

    const res = await request(app)
      .post('/api/orders')
      .send({
        items: [{ product: product._id.toString(), qty: 1 }],
        address: { name: '', phone: '', street: '1 Test St', city: 'Cuttack', state: 'Odisha', pin: '753001' },
        paymentMethod: 'COD',
      });

    expect(res.status).toBe(400);
  });

  it('allows a fully-completed guest checkout without an account', async () => {
    const product = await Product.create({
      name: 'Guest Test Item 2', brand: 'TestBrand', category: 'disposables',
      price: 50, mrp: 60, stock: 10,
    });

    const res = await request(app)
      .post('/api/orders')
      .send({
        items: [{ product: product._id.toString(), qty: 1 }],
        address: { name: 'Guest Shopper', phone: '9876500001', street: '1 Test St', city: 'Cuttack', state: 'Odisha', pin: '753001' },
        customerName: 'Guest Shopper',
        customerPhone: '9876500001',
        guestEmail: 'guest@example.com',
        paymentMethod: 'COD',
      });

    expect(res.status).toBe(201);
    expect(res.body.order.user).toBeFalsy();
    expect(res.body.order.guestEmail).toBe('guest@example.com');
  });
});

import { describe, it, expect, beforeAll, afterAll, afterEach } from 'vitest';
import request from 'supertest';
import app from '../../src/server.js';
import { connectTestDB, disconnectTestDB, clearTestDB } from '../helpers/testDb.js';
import Coupon from '../../src/models/Coupon.model.js';

beforeAll(connectTestDB);
afterAll(disconnectTestDB);
afterEach(clearTestDB);

describe('POST /api/coupons/validate', () => {
  it('applies a valid coupon and returns the correct discount, without requiring login (guest checkout)', async () => {
    await Coupon.create({
      code: 'SAVE10', discountType: 'percentage', discountValue: 10, maxDiscount: 500,
      minOrderValue: 1000, isActive: true, expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    });

    const res = await request(app)
      .post('/api/coupons/validate')
      .send({ code: 'save10', orderValue: 2000 }); // lowercase on purpose — code should be case-insensitive

    expect(res.status).toBe(200);
    expect(res.body.discount).toBe(200);
    expect(res.body.coupon.code).toBe('SAVE10');
  });

  it('rejects a coupon code that does not exist', async () => {
    const res = await request(app)
      .post('/api/coupons/validate')
      .send({ code: 'DOESNOTEXIST', orderValue: 2000 });

    expect(res.status).toBe(404);
  });

  it('rejects a coupon when the order value is below the minimum', async () => {
    await Coupon.create({
      code: 'BIGORDER', discountType: 'flat', discountValue: 500,
      minOrderValue: 5000, isActive: true, expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30),
    });

    const res = await request(app)
      .post('/api/coupons/validate')
      .send({ code: 'BIGORDER', orderValue: 1000 });

    expect(res.status).toBe(400);
  });

  it('rejects an expired coupon', async () => {
    await Coupon.create({
      code: 'EXPIRED', discountType: 'flat', discountValue: 100,
      minOrderValue: 0, isActive: true, expiresAt: new Date(Date.now() - 1000),
    });

    const res = await request(app)
      .post('/api/coupons/validate')
      .send({ code: 'EXPIRED', orderValue: 1000 });

    expect(res.status).toBe(400);
  });
});

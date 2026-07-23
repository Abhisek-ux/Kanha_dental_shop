import { describe, it, expect } from 'vitest';
import Coupon from '../../src/models/Coupon.model.js';

const makeCoupon = (overrides = {}) => new Coupon({
  code: 'TESTCODE',
  discountType: 'percentage',
  discountValue: 10,
  maxDiscount: 500,
  minOrderValue: 1000,
  usageLimit: 100,
  usedCount: 0,
  isActive: true,
  expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30), // 30 days from now
  ...overrides,
});

describe('Coupon.isValidFor', () => {
  it('rejects an inactive coupon', () => {
    const coupon = makeCoupon({ isActive: false });
    expect(coupon.isValidFor(2000).valid).toBe(false);
  });

  it('rejects an expired coupon', () => {
    const coupon = makeCoupon({ expiresAt: new Date(Date.now() - 1000) });
    expect(coupon.isValidFor(2000).valid).toBe(false);
  });

  it('rejects when the usage limit has been reached', () => {
    const coupon = makeCoupon({ usageLimit: 5, usedCount: 5 });
    expect(coupon.isValidFor(2000).valid).toBe(false);
  });

  it('does not enforce a usage limit when it is set to 0 (unlimited)', () => {
    const coupon = makeCoupon({ usageLimit: 0, usedCount: 99999 });
    expect(coupon.isValidFor(2000).valid).toBe(true);
  });

  it('rejects orders below the minimum order value', () => {
    const coupon = makeCoupon({ minOrderValue: 5000 });
    expect(coupon.isValidFor(2000).valid).toBe(false);
  });

  it('accepts a valid, active, unexpired coupon meeting the minimum order value', () => {
    const coupon = makeCoupon();
    expect(coupon.isValidFor(2000).valid).toBe(true);
  });
});

describe('Coupon.calculateDiscount', () => {
  it('calculates a flat discount regardless of order value', () => {
    const coupon = makeCoupon({ discountType: 'flat', discountValue: 300 });
    expect(coupon.calculateDiscount(5000)).toBe(300);
  });

  it('calculates a percentage discount', () => {
    const coupon = makeCoupon({ discountType: 'percentage', discountValue: 10, maxDiscount: 0 });
    expect(coupon.calculateDiscount(2000)).toBe(200);
  });

  it('caps a percentage discount at maxDiscount', () => {
    const coupon = makeCoupon({ discountType: 'percentage', discountValue: 50, maxDiscount: 500 });
    // 50% of 10,000 would be 5,000, but should be capped at 500
    expect(coupon.calculateDiscount(10000)).toBe(500);
  });

  it('never returns a discount larger than the order value itself', () => {
    const coupon = makeCoupon({ discountType: 'flat', discountValue: 99999 });
    expect(coupon.calculateDiscount(500)).toBe(500);
  });

  it('rounds the discount to the nearest whole rupee', () => {
    const coupon = makeCoupon({ discountType: 'percentage', discountValue: 33, maxDiscount: 0 });
    // 33% of 999 = 329.67 → should round to 330
    expect(coupon.calculateDiscount(999)).toBe(330);
  });
});

import { describe, it, expect } from 'vitest';
import Product from '../../src/models/Product.model.js';

// Product.calculateBulkPrice is pure logic operating on the document's own
// fields — no DB connection needed to construct a document and call it.
const makeProduct = (overrides = {}) => new Product({
  name: 'Test Product',
  brand: 'TestBrand',
  category: 'materials',
  price: 100,
  mrp: 120,
  stock: 500,
  bulkPricing: [
    { minQty: 10, maxQty: 49, price: 90, discount: 10 },
    { minQty: 50, maxQty: null, price: 80, discount: 20 },
  ],
  ...overrides,
});

describe('Product.calculateBulkPrice', () => {
  it('returns the base price when quantity is below any tier threshold', () => {
    const product = makeProduct();
    const result = product.calculateBulkPrice(5);
    expect(result.unitPrice).toBe(100);
    expect(result.totalPrice).toBe(500);
    expect(result.tier).toBeNull();
  });

  it('applies the first tier exactly at its minimum quantity', () => {
    const product = makeProduct();
    const result = product.calculateBulkPrice(10);
    expect(result.unitPrice).toBe(90);
    expect(result.totalPrice).toBe(900);
    expect(result.tier.minQty).toBe(10);
  });

  it('stays within the first tier up to its maximum quantity', () => {
    const product = makeProduct();
    const result = product.calculateBulkPrice(49);
    expect(result.unitPrice).toBe(90);
  });

  it('moves to the second tier once quantity crosses into it', () => {
    const product = makeProduct();
    const result = product.calculateBulkPrice(50);
    expect(result.unitPrice).toBe(80);
    expect(result.totalPrice).toBe(4000);
    expect(result.tier.minQty).toBe(50);
  });

  it('applies the highest unlimited tier for very large quantities', () => {
    const product = makeProduct();
    const result = product.calculateBulkPrice(10000);
    expect(result.unitPrice).toBe(80);
  });

  it('falls back to base price when the product has no bulk pricing tiers at all', () => {
    const product = makeProduct({ bulkPricing: [] });
    const result = product.calculateBulkPrice(1000);
    expect(result.unitPrice).toBe(100);
    expect(result.tier).toBeNull();
  });

  it('handles unsorted tier definitions correctly (sorts internally by minQty)', () => {
    const product = makeProduct({
      bulkPricing: [
        { minQty: 50, maxQty: null, price: 80 },
        { minQty: 10, maxQty: 49, price: 90 },
      ],
    });
    expect(product.calculateBulkPrice(15).unitPrice).toBe(90);
    expect(product.calculateBulkPrice(75).unitPrice).toBe(80);
  });
});

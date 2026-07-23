import { describe, it, expect, beforeAll } from 'vitest';

// Set a test secret before importing the module under test, since it reads
// process.env.JWT_SECRET at call time.
beforeAll(() => {
  process.env.JWT_SECRET = 'test-secret-for-unit-tests-only';
  process.env.JWT_EXPIRES_IN = '7d';
});

describe('token utils', () => {
  it('generates a token that verifies back to the same user id', async () => {
    const { generateToken, verifyToken } = await import('../../src/utils/token.js');
    const token = generateToken('507f1f77bcf86cd799439011');
    const decoded = verifyToken(token);
    expect(decoded.id).toBe('507f1f77bcf86cd799439011');
  });

  it('produces a token that fails verification against a different secret', async () => {
    const { generateToken } = await import('../../src/utils/token.js');
    const jwt = (await import('jsonwebtoken')).default;
    const token = generateToken('507f1f77bcf86cd799439011');
    expect(() => jwt.verify(token, 'wrong-secret')).toThrow();
  });

  it('rejects a malformed token', async () => {
    const { verifyToken } = await import('../../src/utils/token.js');
    expect(() => verifyToken('not-a-real-token')).toThrow();
  });
});

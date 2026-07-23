import jwt from 'jsonwebtoken';
import User from '../models/User.model.js';

// ── Verify JWT token ──────────────────────────────────────────────────────────
export const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
      return res.status(401).json({ success: false, message: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) return res.status(401).json({ success: false, message: 'User not found.' });
    if (!user.isActive) return res.status(403).json({ success: false, message: 'Account deactivated.' });

    req.user = user;
    next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ success: false, message: 'Token expired. Please login again.' });
    }
    return res.status(401).json({ success: false, message: 'Invalid token.' });
  }
};

// ── Optional auth: populates req.user if a valid token is present, but never
// rejects the request if there isn't one. Used for routes guests can access
// (e.g. checkout) where logged-in users still get personalized behavior. ─────
export const optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) req.user = user;
  } catch {
    // invalid/expired token on an optional route — just proceed as a guest
  }
  next();
};

// ── Role hierarchy ─────────────────────────────────────────────────────────────
// superadmin > admin > employee > user
const ROLE_LEVELS = { superadmin: 4, admin: 3, employee: 2, user: 1 };

// Allow roles with level >= required
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ success: false, message: 'Not authenticated.' });

    const userLevel   = ROLE_LEVELS[req.user.role] || 0;
    const minLevel    = Math.min(...roles.map(r => ROLE_LEVELS[r] || 99));

    // superadmin always passes
    if (req.user.role === 'superadmin') return next();

    if (userLevel < minLevel) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${roles.join(' or ')}. Your role: ${req.user.role}`,
      });
    }
    next();
  };
};

// Shorthand guards
export const superAdminOnly  = authorize('superadmin');
export const adminOnly       = authorize('admin');           // admin + superadmin
export const adminOrEmployee = authorize('employee');        // employee + admin + superadmin
export const allAuthenticated = protect;                     // any logged-in user

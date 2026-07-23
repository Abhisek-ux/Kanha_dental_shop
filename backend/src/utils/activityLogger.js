import ActivityLog from '../models/ActivityLog.model.js';

/**
 * Records an activity log entry. Fire-and-forget by design — logging should
 * never block or fail the actual request it's describing, so errors are
 * swallowed (and reported to console) rather than thrown.
 *
 * @param {object} req - Express request (needs req.user, req.ip)
 * @param {string} action - short verb phrase, e.g. "Created bill"
 * @param {string} category - one of ActivityLog's category enum values
 * @param {object} [opts]
 * @param {string} [opts.details] - human-readable description
 * @param {string} [opts.targetType] - e.g. 'Order', 'Product'
 * @param {string} [opts.targetId] - human-readable reference
 * @param {object} [opts.metadata] - any extra structured data
 */
/**
 * Records an activity log entry. Fire-and-forget by design — logging should
 * never block or fail the actual request it's describing, so errors are
 * swallowed (and reported to console) rather than thrown.
 *
 * @param {object} req - Express request (needs req.user and req.ip, unless opts.actor is given)
 * @param {string} action - short verb phrase, e.g. "Created bill"
 * @param {string} category - one of ActivityLog's category enum values
 * @param {object} [opts]
 * @param {string} [opts.details] - human-readable description
 * @param {string} [opts.targetType] - e.g. 'Order', 'Product'
 * @param {string} [opts.targetId] - human-readable reference
 * @param {object} [opts.metadata] - any extra structured data
 * @param {object} [opts.actor] - explicit user doc to log as (for pre-auth events like login, where req.user isn't set yet)
 */
export const logActivity = (req, action, category, opts = {}) => {
  const actor = opts.actor || req.user;
  if (!actor) return;
  ActivityLog.create({
    user: actor._id,
    userName: actor.name,
    userRole: actor.role,
    action,
    category,
    details: opts.details || '',
    targetType: opts.targetType || '',
    targetId: opts.targetId || '',
    metadata: opts.metadata || {},
    ip: req.ip || req.headers['x-forwarded-for'] || '',
  }).catch(err => console.error('Activity log error:', err.message));
};

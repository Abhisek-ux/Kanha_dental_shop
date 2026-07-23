import Cart from '../models/Cart.model.js';
import { sendEmail, emailTemplates } from './email.js';

const ABANDON_THRESHOLD_HOURS = 3;   // how long a cart must sit untouched before it's "abandoned"
const CHECK_INTERVAL_MINUTES = 30;    // how often to scan for abandoned carts

const CART_URL = () => `${process.env.FRONTEND_URL || 'http://localhost:5173'}/cart`;

/**
 * Scans for carts that have items, haven't been touched in ABANDON_THRESHOLD_HOURS,
 * and haven't already had a reminder sent for this abandonment cycle — then emails
 * the customer a reminder and marks it sent.
 *
 * Note: `Cart.saveCart` resets `reminderSentAt` to null whenever the customer
 * actively updates their cart again, so a fresh abandonment can trigger a new
 * reminder later — customers are never reminded twice for the same idle cart.
 */
export const checkAbandonedCarts = async () => {
  try {
    const cutoff = new Date(Date.now() - ABANDON_THRESHOLD_HOURS * 60 * 60 * 1000);

    const carts = await Cart.find({
      'items.0': { $exists: true },       // has at least one item
      updatedAt: { $lte: cutoff },
      reminderSentAt: null,
    })
      .populate('user', 'name email isActive')
      .populate('items.product', 'name');

    let sentCount = 0;
    for (const cart of carts) {
      if (!cart.user?.email || !cart.user.isActive) continue;

      try {
        await sendEmail(cart.user.email, emailTemplates.abandonedCart(cart.user, cart.items, CART_URL()));
        cart.reminderSentAt = new Date();
        await cart.save();
        sentCount++;
      } catch (err) {
        console.error(`Abandoned cart email failed for ${cart.user.email}:`, err.message);
      }
    }

    if (sentCount > 0) console.log(`📧 Sent ${sentCount} abandoned cart reminder(s)`);
  } catch (err) {
    console.error('Abandoned cart job error:', err.message);
  }
};

export const startAbandonedCartJob = () => {
  // Run once shortly after startup, then on a recurring interval.
  setTimeout(checkAbandonedCarts, 60 * 1000);
  setInterval(checkAbandonedCarts, CHECK_INTERVAL_MINUTES * 60 * 1000);
  console.log(`⏰ Abandoned cart reminder job scheduled (every ${CHECK_INTERVAL_MINUTES}min, threshold ${ABANDON_THRESHOLD_HOURS}h)`);
};

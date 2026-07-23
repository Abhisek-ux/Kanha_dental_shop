import dotenv from 'dotenv';
dotenv.config();

import nodemailer from 'nodemailer';

const smtpUser = process.env.SMTP_USER?.trim();
const smtpPassword = (process.env.SMTP_PASSWORD || process.env.SMTP_PASS || '')
  .replace(/\s+/g, '')
  .trim();

// Create transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: Number(process.env.SMTP_PORT) || 587,
  secure: Number(process.env.SMTP_PORT) === 465,
  auth: smtpUser && smtpPassword
    ? {
        user: smtpUser,
        pass: smtpPassword,
      }
    : undefined,
});

// Email templates
export const emailTemplates = {
  orderConfirmation: (order, user) => ({
    subject: `Order Confirmation - ${order.orderId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0ea5e9;">Order Confirmed! 🎉</h2>
        <p>Dear ${user.name},</p>
        <p>Thank you for your order. Your order has been confirmed and is being processed.</p>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Order Details</h3>
          <p><strong>Order ID:</strong> ${order.orderId}</p>
          <p><strong>Total Amount:</strong> ₹${order.total.toLocaleString()}</p>
          <p><strong>Payment Method:</strong> ${order.paymentMethod}</p>
          <p><strong>Status:</strong> ${order.status}</p>
        </div>
        
        <h3>Items Ordered:</h3>
        <ul>
          ${order.items.map(item => `
            <li>${item.name} - ${item.qty} x ₹${item.price} = ₹${item.total}</li>
          `).join('')}
        </ul>
        
        <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e2e8f0;">
          <p>Track your order status in your account dashboard.</p>
          <p style="color: #64748b; font-size: 14px;">
            If you have any questions, please contact us at support@kanhadental.com
          </p>
        </div>
        
        <p style="margin-top: 30px;">
          Best regards,<br/>
          <strong>Kanha Dental Shop Team</strong>
        </p>
      </div>
    `,
  }),

  orderStatusUpdate: (order, user, newStatus) => ({
    subject: `Order ${newStatus} - ${order.orderId}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0ea5e9;">Order Status Updated</h2>
        <p>Dear ${user.name},</p>
        <p>Your order <strong>${order.orderId}</strong> status has been updated to: <strong>${newStatus}</strong></p>
        
        <div style="background: #f8fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Total Amount:</strong> ₹${order.total.toLocaleString()}</p>
          <p><strong>Current Status:</strong> ${newStatus}</p>
        </div>
        
        ${newStatus === 'shipped' ? `
          <p style="color: #059669; font-weight: bold;">
            🚚 Your order is on its way! Expected delivery in 3-5 business days.
          </p>
        ` : ''}
        
        ${newStatus === 'delivered' ? `
          <p style="color: #059669; font-weight: bold;">
            ✅ Your order has been delivered! We hope you enjoy your purchase.
          </p>
          <p>Please rate your experience and products in your account.</p>
        ` : ''}
        
        <p style="margin-top: 30px;">
          Best regards,<br/>
          <strong>Kanha Dental Shop Team</strong>
        </p>
      </div>
    `,
  }),

  welcomeEmail: (user) => ({
    subject: 'Welcome to Kanha Dental Shop! 🦷',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0ea5e9;">Welcome to Kanha Dental Shop!</h2>
        <p>Dear ${user.name},</p>
        <p>Thank you for registering with us. We're excited to have you on board!</p>
        
        <div style="background: #f0f9ff; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <h3 style="margin-top: 0;">What's Next?</h3>
          <ul style="line-height: 1.8;">
            <li>Browse our extensive catalog of dental supplies</li>
            <li>Take advantage of bulk pricing on larger orders</li>
            <li>Track your orders in real-time</li>
            <li>Manage your profile and addresses</li>
          </ul>
        </div>
        
        <p>If you have any questions, our team is here to help!</p>
        
        <p style="margin-top: 30px;">
          Best regards,<br/>
          <strong>Kanha Dental Shop Team</strong>
        </p>
      </div>
    `,
  }),

  passwordReset: (user, resetUrl) => ({
    subject: 'Reset Your Password - Kanha Dental Shop',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0ea5e9;">Password Reset Request</h2>
        <p>Dear ${user.name},</p>
        <p>We received a request to reset your password. Click the button below to choose a new one. This link expires in 30 minutes.</p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${resetUrl}" style="background: #0ea5e9; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold;">
            Reset Password
          </a>
        </div>

        <p style="color: #64748b; font-size: 13px;">If the button doesn't work, copy and paste this link into your browser:<br/>${resetUrl}</p>
        <p style="color: #64748b; font-size: 13px;">If you didn't request this, you can safely ignore this email — your password will remain unchanged.</p>

        <p style="margin-top: 30px;">
          Best regards,<br/>
          <strong>Kanha Dental Shop Team</strong>
        </p>
      </div>
    `,
  }),

  returnStatusUpdate: (returnReq, user, order) => {
    const statusCopy = {
      approved: { title: 'Return Approved', color: '#0d9488', body: `Your return request for order <strong>${order.orderId}</strong> has been approved. We'll process your refund shortly.` },
      rejected: { title: 'Return Request Update', color: '#e11d48', body: `Your return request for order <strong>${order.orderId}</strong> could not be approved.${returnReq.adminNote ? ` Reason: ${returnReq.adminNote}` : ''}` },
      refunded: { title: 'Refund Processed', color: '#0284c7', body: `Your refund of ₹${returnReq.refundAmount.toLocaleString()} for order <strong>${order.orderId}</strong> has been processed and should reflect in your original payment method within 5-7 business days.` },
    };
    const copy = statusCopy[returnReq.status] || statusCopy.approved;

    return {
      subject: `${copy.title} - ${order.orderId}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: ${copy.color};">${copy.title}</h2>
          <p>Dear ${user.name},</p>
          <p>${copy.body}</p>

          ${returnReq.adminNote && returnReq.status !== 'rejected' ? `<p style="color: #64748b; font-size: 13px;">Note from our team: ${returnReq.adminNote}</p>` : ''}

          <p style="margin-top: 30px;">
            Best regards,<br/>
            <strong>Kanha Dental Shop Team</strong>
          </p>
        </div>
      `,
    };
  },

  twoFactorCode: (user, otp) => ({
    subject: `Your login code: ${otp}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #0284c7;">Verify Your Login</h2>
        <p>Dear ${user.name},</p>
        <p>Use the code below to complete your sign-in. This code expires in 10 minutes.</p>

        <div style="text-align: center; margin: 30px 0;">
          <span style="display: inline-block; background: #f0f9ff; border: 2px solid #0284c7; border-radius: 12px; padding: 16px 32px; font-size: 32px; font-weight: bold; letter-spacing: 8px; color: #0284c7;">
            ${otp}
          </span>
        </div>

        <p style="color: #64748b; font-size: 13px;">If you didn't try to sign in, someone may have your password — consider changing it and contact your administrator.</p>

        <p style="margin-top: 30px;">
          Best regards,<br/>
          <strong>Kanha Dental Shop Team</strong>
        </p>
      </div>
    `,
  }),

  abandonedCart: (user, items, cartUrl) => {
    const itemRows = items.slice(0, 5).map(i => `
      <tr>
        <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9;">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span>${i.product?.name || i.name || 'Product'}</span>
          </div>
        </td>
        <td style="padding: 8px 0; border-bottom: 1px solid #f1f5f9; text-align: right; color: #64748b;">Qty: ${i.qty}</td>
      </tr>
    `).join('');

    return {
      subject: 'You left something in your cart 🦷',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #0284c7;">Still thinking it over?</h2>
          <p>Dear ${user.name},</p>
          <p>You've got ${items.length} item${items.length > 1 ? 's' : ''} waiting in your cart at Kanha Dental Shop. We've saved them for you — just pick up where you left off.</p>

          <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
            ${itemRows}
          </table>
          ${items.length > 5 ? `<p style="color: #64748b; font-size: 13px;">...and ${items.length - 5} more item(s)</p>` : ''}

          <div style="text-align: center; margin: 30px 0;">
            <a href="${cartUrl}" style="background: #0284c7; color: white; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: bold;">
              Return to Your Cart
            </a>
          </div>

          <p style="color: #64748b; font-size: 13px;">If you've already completed this order, you can safely ignore this email.</p>

          <p style="margin-top: 30px;">
            Best regards,<br/>
            <strong>Kanha Dental Shop Team</strong>
          </p>
        </div>
      `,
    };
  },

  lowStockAlert: (product, currentStock) => ({
    subject: `⚠️ Low Stock Alert - ${product.name}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #f59e0b;">Low Stock Alert</h2>
        <p>The following product is running low on stock:</p>
        
        <div style="background: #fef3c7; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #f59e0b;">
          <h3 style="margin-top: 0;">${product.name}</h3>
          <p><strong>Brand:</strong> ${product.brand}</p>
          <p><strong>Current Stock:</strong> ${currentStock} units</p>
          <p><strong>Category:</strong> ${product.category}</p>
        </div>
        
        <p style="color: #dc2626; font-weight: bold;">
          Action Required: Please restock this item soon to avoid stock-outs.
        </p>
        
        <p style="margin-top: 30px;">
          <strong>Kanha Dental Inventory System</strong>
        </p>
      </div>
    `,
  }),
};

// Send email function
export const sendEmail = async (to, template) => {
  try {
    const mailOptions = {
      from: `"Kanha Dental Shop" <${process.env.SMTP_USER}>`,
      to,
      subject: template.subject,
      html: template.html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Email error:', error);
    return { success: false, error: error.message };
  }
};

// Verify connection
export const verifyEmailConnection = async () => {
  try {
    if (!transporter.options.auth?.user || !transporter.options.auth?.pass) {
      console.error('❌ Email server error: SMTP credentials are missing. Check SMTP_USER and SMTP_PASSWORD in .env');
      return false;
    }

    await transporter.verify();
    console.log('✅ Email server is ready');
    return true;
  } catch (error) {
    console.error('❌ Email server error:', error.message);
    return false;
  }
};

export default transporter;

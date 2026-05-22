'use strict';
/**
 * backend/src/utils/whatsappHelper.js
 * WhatsApp messaging via Twilio WhatsApp API.
 * Falls back to console.log in dev when credentials are missing.
 */

let twilioClient = null;

function getClient() {
  if (!twilioClient) {
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN) {
      return null; // dev mode — no Twilio configured
    }
    const twilio = require('twilio');
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return twilioClient;
}

const FROM_NUMBER = process.env.TWILIO_WHATSAPP_FROM || 'whatsapp:+14155238886';

/**
 * Send a WhatsApp message.
 * @param {string} toPhone  E.164 format, e.g. +250788123456
 * @param {string} message
 * @param {object} opts     { businessId, userId, messageType }
 * @returns {Promise<{sid: string|null, status: string}>}
 */
async function sendWhatsApp(toPhone, message, opts = {}) {
  const { pool } = require('../config/db');
  const to = `whatsapp:${toPhone.startsWith('+') ? toPhone : '+' + toPhone}`;

  let sid = null;
  let status = 'pending';

  const client = getClient();
  if (client) {
    try {
      const msg = await client.messages.create({ from: FROM_NUMBER, to, body: message });
      sid    = msg.sid;
      status = 'sent';
    } catch (err) {
      console.error('[WhatsApp] Send error:', err.message);
      status = 'failed';
    }
  } else {
    // Dev fallback
    console.log(`[WhatsApp DEV] To: ${toPhone}\nMessage: ${message}`);
    status = 'sent';
  }

  // Log to DB
  try {
    await pool.execute(
      `INSERT INTO whatsapp_logs (business_id, sent_by, to_phone, message_type, message_body, status, provider_sid, sent_at)
       VALUES (?,?,?,?,?,?,?,NOW())`,
      [opts.businessId || null, opts.userId || null, toPhone, opts.messageType || 'notification', message, status, sid]
    );
  } catch { /* non-critical */ }

  return { sid, status };
}

/**
 * Send 4-digit verification code to admin.
 */
async function sendVerificationCode(adminPhone, code, employeeName) {
  const message =
    `*OptiFinance* 🔐\n\n` +
    `A new user *${employeeName}* has requested to join your business.\n\n` +
    `Their verification code is: *${code}*\n\n` +
    `Share this code with them so they can complete registration.\n` +
    `_Code expires in 24 hours._`;

  return sendWhatsApp(adminPhone, message, { messageType: 'verification' });
}

/**
 * Send daily/weekly business report.
 */
async function sendBusinessReport(adminPhone, report, businessId) {
  const message =
    `📊 *OptiFinance Business Report*\n\n` +
    `Business: ${report.businessName}\n` +
    `Period: ${report.period}\n\n` +
    `💰 Revenue: ${report.currency} ${Number(report.revenue).toLocaleString()}\n` +
    `📦 Sales: ${report.salesCount} transactions\n` +
    `💸 Expenses: ${report.currency} ${Number(report.expenses).toLocaleString()}\n` +
    `📈 Net Profit: ${report.currency} ${Number(report.profit).toLocaleString()}\n\n` +
    `🤖 AI Insight: ${report.aiInsight}\n\n` +
    `_Powered by OptiFinance AI_`;

  return sendWhatsApp(adminPhone, message, { businessId, messageType: 'report' });
}

/**
 * Send low-stock alert.
 */
async function sendLowStockAlert(adminPhone, products, businessId) {
  const lines = products.slice(0, 5).map(p => `  • ${p.name}: ${p.quantity} units left`).join('\n');
  const message =
    `⚠️ *OptiFinance Low Stock Alert*\n\n` +
    `The following products need restocking:\n${lines}\n\n` +
    `${products.length > 5 ? `...and ${products.length - 5} more.\n\n` : ''}` +
    `_Login to OptiFinance to manage inventory._`;

  return sendWhatsApp(adminPhone, message, { businessId, messageType: 'alert' });
}

module.exports = { sendWhatsApp, sendVerificationCode, sendBusinessReport, sendLowStockAlert };

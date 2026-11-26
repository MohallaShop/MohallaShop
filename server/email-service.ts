import nodemailer from "nodemailer";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { database as db } from "./database.ts";
import { renderLoginOtpEmail } from "./otp-email-template.ts";

export function escapeHtml(str) {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Load .env.local or .env if present
try {
  if (typeof process.loadEnvFile === "function") {
    if (fs.existsSync(".env.local")) {
      process.loadEnvFile(".env.local");
    } else if (fs.existsSync(".env")) {
      process.loadEnvFile(".env");
    }
  }
} catch {
  // Ignore if already loaded or not supported
}

export function getTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_PASS || "").replace(/\s+/g, "").trim();

  const isPlaceholder = !pass || pass.includes("changeme") || pass.includes("your-") || pass.length < 6;

  if (user && pass && !isPlaceholder) {
    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      pool: true,
      maxConnections: 3,
      maxMessages: 100,
    });
  }

  return null;
}

export async function verifySmtpConnection() {
  const transporter = getTransporter();
  if (!transporter) {
    return { configured: false, reason: "SMTP_USER or SMTP_PASS missing/placeholder in environment" };
  }
  try {
    await transporter.verify();
    return { configured: true, connected: true, host: process.env.SMTP_HOST || "smtp.gmail.com" };
  } catch (err) {
    return { configured: true, connected: false, error: err.message };
  }
}

export function logEmail(recipient, templateType, subject, messageId, status, errorMsg = null) {
  try {
    if (db) {
      db.prepare(`
        INSERT INTO email_logs (recipient, template_type, subject, message_id, status, error_message)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(recipient, templateType, subject, messageId || null, status, errorMsg ? String(errorMsg) : null);
    }
  } catch (err) {
    console.warn("[EMAIL LOG ERROR]", err?.message);
  }
}

export function getEmailLogs(limit = 50) {
  try {
    if (db) {
      return db.prepare("SELECT * FROM email_logs ORDER BY id DESC LIMIT ?").all(limit);
    }
  } catch (err) {
    console.warn("[EMAIL GET LOGS ERROR]", err?.message);
  }
  return [];
}

export function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

function buildEmailShell({ title, preheader, contentHtml, footerExtra = "" }) {
  return `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F8F7FC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171329;">
  <div style="display: none; max-height: 0px; overflow: hidden; mso-hide: all; font-size: 1px; line-height: 1px; color: #FFFFFF; opacity: 0;">
    ${escapeHtml(preheader)}
  </div>
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F8F7FC; width: 100% !important; margin: 0; padding: 0;">
    <tr>
      <td align="center" style="padding: 24px 16px 36px 16px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 540px; background-color: #FFFFFF; border-radius: 16px; border: 1px solid #E6E2F5; overflow: hidden; box-shadow: 0 4px 16px rgba(108, 43, 217, 0.05);">
          <tr>
            <td style="height: 5px; background: linear-gradient(90deg, #6C2BD9 0%, #8B5CF6 100%); background-color: #6C2BD9;">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" style="padding: 24px 24px 16px 24px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="width: 44px; height: 44px; background-color: #6C2BD9; border-radius: 12px; text-align: center; vertical-align: middle;">
                    <span style="font-size: 22px; font-weight: 900; color: #FFFFFF; line-height: 44px;">M</span>
                  </td>
                </tr>
              </table>
              <h1 style="margin: 8px 0 0 0; font-size: 21px; font-weight: 800; color: #171329; letter-spacing: -0.3px;">
                Mohalla<span style="color: #6C2BD9;">Shop</span>
              </h1>
              <p style="margin: 2px 0 0 0; font-size: 12px; font-weight: 600; color: #6B6580;">
                Apne Mohalle Ki Dukan &bull; mohallashop.in
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 24px;">
              <div style="height: 1px; background-color: #F1EFF8;">&nbsp;</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 22px 24px 26px 24px; text-align: left;">
              ${contentHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color: #FAFAFD; padding: 18px 24px; border-top: 1px solid #F1EFF8; text-align: center;">
              ${footerExtra ? `<div style="margin-bottom: 10px;">${footerExtra}</div>` : ""}
              <p style="margin: 0 0 4px 0; font-size: 11px; font-weight: 700; color: #171329;">
                MohallaShop &bull; Apne Mohalle Ki Dukan
              </p>
              <p style="margin: 0 0 4px 0; font-size: 10px; color: #6B6580; line-height: 1.4;">
                Civil Lines, Morena, Madhya Pradesh &mdash; 476001, India
              </p>
              <p style="margin: 0 0 6px 0; font-size: 10px; color: #6B6580; line-height: 1.4;">
                Website: <a href="https://mohallashop.in" style="color: #6C2BD9; text-decoration: none; font-weight: 600;">mohallashop.in</a> &bull; Support: <a href="mailto:Mohallashop2026@gmail.com" style="color: #6C2BD9; text-decoration: none;">Mohallashop2026@gmail.com</a>
              </p>
              <p style="margin: 0; font-size: 9px; color: #9E96B5; line-height: 1.4;">
                This is an automated transactional security notification. Replies to this mailbox are not monitored.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

// ─── 1. OTP EMAIL SYSTEM (Anti-Threading & Unique Message-ID) ────────────────
export async function sendOtpEmail(email, otp, name = "Valued Customer", purpose = "login") {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop" <Mohallashop2026@gmail.com>';
  const replyToAddress = process.env.SMTP_USER || "Mohallashop2026@gmail.com";

  const timeStr = new Date().toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" });
  const refCode = crypto.randomInt(1000, 9999);

  let subjectAction = "Verification Code";
  if (purpose === "signup") subjectAction = "Signup Code";
  else if (purpose === "password_reset") subjectAction = "Password Reset Code";
  else if (purpose === "seller_login") subjectAction = "Merchant Portal Code";
  else if (purpose === "rider_login") subjectAction = "Rider Fleet Code";
  else if (purpose === "login") subjectAction = "Login Verification Code";

  // Distinct subject token and timestamp to mitigate algorithmic Gmail conversation grouping
  const subject = `[MS-${refCode}] ${subjectAction}: ${otp} (${timeStr})`;
  const preheader = `Your MohallaShop ${subjectAction.toLowerCase()} is ${otp}. Valid for 10 minutes.`;

  const contentHtml = `
    <h2 style="margin: 0 0 10px 0; font-size: 18px; font-weight: 700; color: #171329;">
      ${escapeHtml(subjectAction)}
    </h2>
    <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.6; color: #4B465C;">
      Namaste <strong>${escapeHtml(name)}</strong>, please use the following 6-digit verification code to complete your MohallaShop request:
    </p>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F9F8FE; border: 1.5px solid #DDD6FE; border-radius: 12px; margin: 18px 0;">
      <tr>
        <td align="center" style="padding: 20px 16px;">
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px; color: #6C2BD9; margin-bottom: 8px;">
            Your Active One-Time Password
          </div>
          <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Courier New', monospace; font-size: 38px; font-weight: 900; letter-spacing: 8px; color: #6C2BD9; line-height: 1.2;">
            ${otp}
          </div>
        </td>
      </tr>
    </table>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FEF3C7; border-left: 4px solid #D97706; border-radius: 6px; margin: 0 0 16px 0;">
      <tr>
        <td style="padding: 10px 12px; text-align: left;">
          <span style="font-size: 12px; font-weight: 700; color: #92400E;">
            &#x26A0;&#xFE0F; If you requested multiple codes, use ONLY this latest code. Previous codes expire immediately.
          </span>
        </td>
      </tr>
    </table>

    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F0FDF4; border: 1px solid #DCFCE7; border-radius: 8px; margin: 0 0 16px 0;">
      <tr>
        <td style="padding: 8px 12px; text-align: center;">
          <span style="font-size: 12px; font-weight: 600; color: #15803D;">
            &#x23F1; This code is strictly valid for 10 minutes only.
          </span>
        </td>
      </tr>
    </table>

    <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #6B6580;">
      <strong>Security Notice:</strong> Never share this code with anyone. MohallaShop staff or delivery partners will never ask for your verification code.
    </p>
  `;

  const htmlContent = purpose === "rider_auth" || purpose === "rider_login"
    ? renderLoginOtpEmail(otp, email)
    : buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-otp-${Date.now()}.${crypto.randomBytes(6).toString("hex")}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: email,
        replyTo: replyToAddress,
        subject,
        text: `Namaste ${name},\n\nYour MohallaShop ${subjectAction.toLowerCase()} is: ${otp}\n\nValid for 10 minutes.\nIf you requested multiple codes, use ONLY this latest code.\n\n---\nMohallaShop | Apne Mohalle Ki Dukan\nhttps://mohallashop.in`,
        html: htmlContent,
        messageId: uniqueMessageId,
        headers: {
          "Auto-Submitted": "auto-generated",
          "X-Auto-Response-Suppress": "All",
          "X-Entity-Ref-ID": crypto.randomUUID(),
          "X-Priority": "1",
        },
      });
      console.log("[EMAIL OTP] Sent OTP to recipient:", email, info.messageId);
      logEmail(email, "otp", subject, info.messageId, "sent");
      return { success: true, delivered: true, messageId: info.messageId };
    } catch (sendErr) {
      console.error("[EMAIL OTP ERROR] Failed to send email to recipient:", email, sendErr?.message);
      logEmail(email, "otp", subject, uniqueMessageId, "failed", sendErr?.message);
      return { success: false, delivered: false, simulated: true, otp, error: sendErr?.message, smtpError: true };
    }
  } else {
    if (process.env.NODE_ENV === "development" || process.env.API_RUNTIME === "local") {
      console.warn("[EMAIL OTP - SIMULATED] Recipient:", email, "| Code: [", otp, "] | Ref: MS-" + refCode);
    } else {
      console.warn("[EMAIL OTP - SIMULATED] Recipient:", email, "| Code: [ REDACTED ] | Ref: MS-" + refCode);
    }
    logEmail(email, "otp", subject, uniqueMessageId, "simulated");
    return { success: true, delivered: false, simulated: true, otp, notice: "Simulated email (SMTP not configured or local mode)" };
  }
}

// ─── 2. CUSTOMER WELCOME EMAIL ──────────────────────────────────────────────
export async function sendCustomerWelcomeEmail(email, name = "Customer") {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop" <Mohallashop2026@gmail.com>';
  const subject = "Welcome to MohallaShop – Apne Mohalle Ki Dukan!";
  const preheader = `Welcome ${name}! Start ordering fresh groceries and daily essentials from trusted neighborhood shops.`;

  const contentHtml = `
    <h2 style="margin: 0 0 12px 0; font-size: 19px; font-weight: 800; color: #171329;">
      Welcome to MohallaShop! &#x1F389;
    </h2>
    <p style="margin: 0 0 14px 0; font-size: 14px; line-height: 1.6; color: #4B465C;">
      Namaste <strong>${escapeHtml(name)}</strong>, welcome to MohallaShop! We connect you directly with your favorite neighborhood kirana stores, fresh fruit & vegetable sellers, dairies, and local shops in Morena.
    </p>

    <div style="background-color: #F8F7FF; border: 1px solid #E4E0F5; border-radius: 12px; padding: 16px 20px; margin: 18px 0;">
      <div style="font-size: 13px; font-weight: 700; color: #5B21F5; margin-bottom: 8px;">What you can do on MohallaShop:</div>
      <ul style="margin: 0; padding-left: 18px; font-size: 13px; color: #4B465C; line-height: 1.7;">
        <li>Order in 15-30 minutes from your trusted neighborhood dukan</li>
        <li>Live delivery tracking with dedicated delivery partners</li>
        <li>Cash on Delivery (COD), UPI QR & MohallaShop Wallet</li>
        <li>Support local neighborhood shopkeepers and kirana owners</li>
      </ul>
    </div>

    <div style="text-align: center; margin: 24px 0;">
      <a href="https://mohallashop.in" style="display: inline-block; background-color: #6C2BD9; color: #FFFFFF; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 10px; text-decoration: none;">
        Start Shopping Now
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-welcome-${Date.now()}.${crypto.randomBytes(6).toString("hex")}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: email,
        subject,
        html: htmlContent,
        messageId: uniqueMessageId,
      });
      logEmail(email, "welcome", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "welcome", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "welcome", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

// ─── 3. CUSTOMER ORDER CONFIRMATION EMAIL ───────────────────────────────────
export async function sendCustomerOrderPlacedEmail(email, customerName, order, items = []) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Orders" <Mohallashop2026@gmail.com>';
  const orderNum = order.order_number || String(order.id);
  const subject = `Order Confirmed: #${orderNum} from ${order.shop_name || "MohallaShop"} (₹${order.total})`;
  const preheader = `Your order #${orderNum} has been received and sent to the shopkeeper for confirmation.`;

  const itemsRows = (items || []).map((it) => `
    <tr>
      <td style="padding: 8px 0; border-bottom: 1px solid #F1EFF8; font-size: 13px; color: #171329;">
        <strong>${escapeHtml(it.name || it.product_name)}</strong> &times; ${it.quantity || 1}
      </td>
      <td align="right" style="padding: 8px 0; border-bottom: 1px solid #F1EFF8; font-size: 13px; font-weight: 700; color: #171329;">
        ₹${Number(it.total || (it.price * (it.quantity || 1))) || 0}
      </td>
    </tr>
  `).join("");

  const contentHtml = `
    <h2 style="margin: 0 0 10px 0; font-size: 19px; font-weight: 800; color: #171329;">
      Order Placed Successfully! &#x1F6D2;
    </h2>
    <p style="margin: 0 0 14px 0; font-size: 14px; line-height: 1.6; color: #4B465C;">
      Namaste <strong>${escapeHtml(customerName || "Customer")}</strong>, thank you for your order! <strong>${escapeHtml(order.shop_name || "Your local shop")}</strong> has received your order and is preparing to confirm it.
    </p>

    <div style="background-color: #F8F7FF; border: 1px solid #E4E0F5; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="display: flex; justify-content: space-between; font-size: 13px; color: #6B6580; margin-bottom: 4px;">
        <span>Order Number:</span> <strong style="color: #6C2BD9;">#${escapeHtml(orderNum)}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 13px; color: #6B6580; margin-bottom: 4px;">
        <span>Payment Method:</span> <strong style="color: #171329; text-transform: uppercase;">${escapeHtml(order.payment_method || "COD")}</strong>
      </div>
      <div style="display: flex; justify-content: space-between; font-size: 13px; color: #6B6580;">
        <span>Estimated Delivery:</span> <strong style="color: #15803D;">${escapeHtml(order.estimated_delivery || "15-25 mins")}</strong>
      </div>
    </div>

    <h3 style="margin: 18px 0 8px 0; font-size: 14px; font-weight: 700; color: #171329;">Order Summary</h3>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 16px;">
      ${itemsRows}
      <tr>
        <td style="padding: 10px 0 4px 0; font-size: 13px; color: #6B6580;">Items Total:</td>
        <td align="right" style="padding: 10px 0 4px 0; font-size: 13px; color: #171329;">₹${order.items_total || order.total}</td>
      </tr>
      <tr>
        <td style="padding: 4px 0; font-size: 13px; color: #6B6580;">Delivery Fee:</td>
        <td align="right" style="padding: 4px 0; font-size: 13px; color: #171329;">₹${order.delivery_fee || 0}</td>
      </tr>
      <tr>
        <td style="padding: 10px 0; border-top: 1.5px solid #DDD6FE; font-size: 15px; font-weight: 800; color: #171329;">Grand Total:</td>
        <td align="right" style="padding: 10px 0; border-top: 1.5px solid #DDD6FE; font-size: 16px; font-weight: 900; color: #6C2BD9;">₹${order.total}</td>
      </tr>
    </table>

    <div style="text-align: center; margin: 20px 0;">
      <a href="https://mohallashop.in/orders/${order.id || orderNum}" style="display: inline-block; background-color: #6C2BD9; color: #FFFFFF; font-weight: 700; font-size: 13px; padding: 10px 24px; border-radius: 8px; text-decoration: none;">
        Track Live Delivery
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-order-${order.id}-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: email,
        subject,
        html: htmlContent,
        messageId: uniqueMessageId,
      });
      logEmail(email, "order_placed", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "order_placed", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "order_placed", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

// ─── 4. CUSTOMER ORDER STATUS UPDATES (Lifecycle Stepper) ────────────────────
export async function sendCustomerOrderStatusEmail(email, customerName, order, status, details = {}) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Orders" <Mohallashop2026@gmail.com>';
  const orderNum = order.order_number || String(order.id);

  let statusTitle = "Order Update";
  let statusBadge = "#6C2BD9";
  let statusDesc = "Your order status has been updated.";
  let extraContent = "";

  if (status === "seller_accepted" || status === "accepted") {
    statusTitle = "Order Confirmed by Shopkeeper";
    statusBadge = "#16A34A";
    statusDesc = `${order.shop_name || "The shop"} has confirmed your order and started picking the items.`;
  } else if (status === "preparing") {
    statusTitle = "Your Order is Being Packed";
    statusBadge = "#D97706";
    statusDesc = "Items are safely packed and ready for delivery partner pickup.";
  } else if (status === "out_for_delivery") {
    statusTitle = "Out for Delivery! 🛵";
    statusBadge = "#5B21F5";
    statusDesc = "Your delivery partner has picked up your package and is on the way.";
    const deliveryOtp = order.delivery_otp || details.deliveryOtp || details.delivery_otp;
    if (deliveryOtp) {
      extraContent = `
        <div style="background-color: #F5F3FF; border: 2px dashed #6C2BD9; border-radius: 12px; padding: 14px 18px; margin: 16px 0; text-align: center;">
          <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; color: #6C2BD9; margin-bottom: 4px;">
            Your Delivery OTP
          </div>
          <div style="font-size: 28px; font-weight: 900; letter-spacing: 5px; color: #6C2BD9; font-family: monospace;">
            ${escapeHtml(deliveryOtp)}
          </div>
          <div style="font-size: 11px; color: #4B465C; margin-top: 4px;">
            Share this 4-digit code ONLY when delivery partner arrives at your door.
          </div>
        </div>
      `;
    }
  } else if (status === "delivered") {
    statusTitle = "Order Delivered! Enjoy! 🎉";
    statusBadge = "#16A34A";
    statusDesc = "Your order has been delivered successfully. Thank you for shopping local with MohallaShop!";
  } else if (status === "seller_rejected" || status === "cancelled") {
    statusTitle = "Order Cancelled";
    statusBadge = "#DC2626";
    statusDesc = details.reason ? `Reason: ${details.reason}` : "Your order could not be fulfilled at this time.";
    extraContent = `
      <div style="background-color: #FEF2F2; border: 1px solid #FECACA; border-radius: 10px; padding: 12px 16px; margin: 14px 0; font-size: 13px; color: #991B1B;">
        <strong>Refund Status:</strong> If you paid online or via wallet, a full refund of ₹${order.total} has been credited back to your account.
      </div>
    `;
  }

  const subject = `Order #${orderNum}: ${statusTitle}`;
  const preheader = `Order #${orderNum} status update: ${statusDesc}`;

  const contentHtml = `
    <div style="display: inline-block; background-color: ${statusBadge}; color: #FFFFFF; font-size: 11px; font-weight: 700; padding: 4px 10px; border-radius: 6px; text-transform: uppercase; margin-bottom: 10px;">
      ${escapeHtml(statusTitle)}
    </div>
    <h2 style="margin: 0 0 10px 0; font-size: 18px; font-weight: 800; color: #171329;">
      Order #${escapeHtml(orderNum)}
    </h2>
    <p style="margin: 0 0 14px 0; font-size: 14px; line-height: 1.6; color: #4B465C;">
      Namaste <strong>${escapeHtml(customerName || "Customer")}</strong>, ${statusDesc}
    </p>

    ${extraContent}

    <div style="text-align: center; margin: 22px 0;">
      <a href="https://mohallashop.in/orders/${order.id || orderNum}" style="display: inline-block; background-color: #6C2BD9; color: #FFFFFF; font-weight: 700; font-size: 13px; padding: 10px 24px; border-radius: 8px; text-decoration: none;">
        View Order Status
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-status-${order.id}-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: email,
        subject,
        html: htmlContent,
        messageId: uniqueMessageId,
      });
      logEmail(email, "order_status_" + status, subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "order_status_" + status, subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "order_status_" + status, subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

// ─── 5. SELLER NOTIFICATIONS (New Order Alert) ──────────────────────────────
export async function sendSellerNewOrderAlertEmail(email, sellerName, order, items = []) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Merchant Alert" <Mohallashop2026@gmail.com>';
  const orderNum = order.order_number || String(order.id);
  const subject = `🚨 New Order Received: #${orderNum} (₹${order.total})`;
  const preheader = `You have received a new customer order #${orderNum}. Please accept and start preparing.`;

  const itemsList = (items || []).map((it) => `
    <li style="margin-bottom: 4px; font-size: 13px; color: #171329;">
      <strong>${escapeHtml(it.name || it.product_name)}</strong> &times; ${it.quantity || 1}
    </li>
  `).join("");

  const contentHtml = `
    <h2 style="margin: 0 0 10px 0; font-size: 18px; font-weight: 800; color: #1E1B4B;">
      New Customer Order Received! 🛍️
    </h2>
    <p style="margin: 0 0 14px 0; font-size: 14px; line-height: 1.6; color: #4B465C;">
      Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>, an order has just been placed for your store on MohallaShop:
    </p>

    <div style="background-color: #F8F7FF; border: 1.5px solid #DDD6FE; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="font-size: 16px; font-weight: 800; color: #5B21F5;">Order #${escapeHtml(orderNum)}</div>
      <div style="font-size: 14px; font-weight: 700; color: #16A34A; margin-top: 4px;">Total Value: ₹${order.total}</div>
      <div style="font-size: 12px; color: #6B6580; margin-top: 2px;">Payment: ${escapeHtml(order.payment_method || "COD").toUpperCase()}</div>
    </div>

    <h3 style="margin: 14px 0 6px 0; font-size: 13px; font-weight: 700; color: #171329;">Ordered Items:</h3>
    <ul style="margin: 0; padding-left: 18px;">
      ${itemsList}
    </ul>

    <div style="text-align: center; margin: 22px 0;">
      <a href="https://mohallashop.in/seller" style="display: inline-block; background-color: #16A34A; color: #FFFFFF; font-weight: 700; font-size: 13px; padding: 11px 26px; border-radius: 8px; text-decoration: none;">
        Open Seller Dashboard & Accept
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-seller-order-${order.id}-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: email,
        subject,
        html: htmlContent,
        messageId: uniqueMessageId,
      });
      logEmail(email, "seller_order_alert", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "seller_order_alert", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "seller_order_alert", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

// ─── 6. SELLER APPLICATION & KYC LIFECYCLE (Preserved Existing APIs) ─────────
export async function sendSellerApplicationSubmittedEmail(email, sellerName, shopName, applicationId) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Seller Team" <Mohallashop2026@gmail.com>';
  const subject = "MohallaShop Seller Application Submitted";
  const preheader = `Your merchant application MS-${String(applicationId).padStart(6, "0")} is under review.`;

  const contentHtml = `
    <h2 style="margin: 0 0 14px 0; color: #1E1B4B; font-size: 19px; font-weight: 800;">
      MohallaShop Seller Application
    </h2>
    <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
      Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>,
    </p>
    <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
      Your seller application for <strong>${escapeHtml(shopName || "your shop")}</strong> has been successfully submitted to MohallaShop.
    </p>
    
    <div style="background-color: #F8F7FF; border: 1px solid #E4E0F5; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="font-size: 11px; color: #7C6FA0; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Application ID</div>
      <div style="font-size: 18px; color: #5B21F5; font-weight: 800; font-family: monospace; margin-top: 2px;">MS-${String(applicationId).padStart(6, "0")}</div>
      <div style="margin-top: 10px; font-size: 11px; color: #7C6FA0; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Current Status</div>
      <div style="font-size: 13px; color: #D97706; font-weight: 700; margin-top: 2px;">● Under Review</div>
    </div>

    <p style="color: #4A4560; font-size: 13px; line-height: 1.6; margin: 0 0 12px 0;">
      Our verification team will review your business information and KYC documents within 24-48 business hours.
    </p>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-seller-app-${applicationId}-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({ from: fromAddress, to: email, subject, html: htmlContent, messageId: uniqueMessageId });
      logEmail(email, "seller_app_submitted", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "seller_app_submitted", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "seller_app_submitted", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

export async function sendSellerApprovedEmail(email, sellerName, shopName) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Seller Team" <Mohallashop2026@gmail.com>';
  const subject = "Your MohallaShop Seller Account Has Been Approved!";
  const preheader = `Congratulations ${sellerName}! Your shop ${shopName} is approved and live on MohallaShop.`;

  const contentHtml = `
    <h2 style="margin: 0 0 14px 0; color: #15803D; font-size: 20px; font-weight: 800;">
      Congratulations! Seller Account Approved &#x2705;
    </h2>
    <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
      Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>, great news! Your merchant account for <strong>${escapeHtml(shopName || "your shop")}</strong> has been approved.
    </p>
    
    <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="font-size: 14px; color: #15803D; font-weight: 700;">✓ Account Status: Active & Live</div>
      <div style="font-size: 13px; color: #166534; margin-top: 4px;">You can now sign in to your Seller Dashboard to add products, set stock, and start fulfilling customer orders.</div>
    </div>

    <div style="text-align: center; margin: 22px 0;">
      <a href="https://mohallashop.in/seller" style="display: inline-block; background-color: #5B21F5; color: #FFFFFF; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 8px; text-decoration: none;">
        Open Seller Dashboard
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-seller-approved-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({ from: fromAddress, to: email, subject, html: htmlContent, messageId: uniqueMessageId });
      logEmail(email, "seller_approved", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "seller_approved", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "seller_approved", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

export async function sendSellerChangesRequestedEmail(email, sellerName, shopName, reason) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Seller Team" <Mohallashop2026@gmail.com>';
  const subject = "Action Required: Update Your MohallaShop Seller Application";
  const preheader = "Additional information or updated documents are required for your seller account verification.";

  const contentHtml = `
    <h2 style="margin: 0 0 14px 0; color: #D97706; font-size: 18px; font-weight: 800;">
      Changes Required for Seller Verification
    </h2>
    <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
      Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>, our team reviewed your application for <strong>${escapeHtml(shopName || "your shop")}</strong> and noted that some details require correction:
    </p>
    
    <div style="background-color: #FEFCE8; border: 1px solid #FEF08A; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="font-size: 11px; color: #854D0E; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Required Changes</div>
      <div style="font-size: 13px; color: #713F12; margin-top: 4px; font-weight: 600;">${escapeHtml(reason || "Please update your documents or business details.")}</div>
    </div>

    <div style="text-align: center; margin: 20px 0;">
      <a href="https://mohallashop.in/seller" style="display: inline-block; background-color: #D97706; color: #FFFFFF; font-weight: 700; font-size: 13px; padding: 10px 24px; border-radius: 8px; text-decoration: none;">
        Update Documents Now
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-seller-changes-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({ from: fromAddress, to: email, subject, html: htmlContent, messageId: uniqueMessageId });
      logEmail(email, "seller_changes", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "seller_changes", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "seller_changes", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

export async function sendSellerRejectedEmail(email, sellerName, shopName, reason) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Seller Team" <Mohallashop2026@gmail.com>';
  const subject = "MohallaShop Seller Application Status Update";
  const preheader = "Update regarding your MohallaShop seller application.";

  const contentHtml = `
    <h2 style="margin: 0 0 14px 0; color: #DC2626; font-size: 18px; font-weight: 800;">
      Seller Application Status Update
    </h2>
    <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
      Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>, thank you for your interest in MohallaShop. After review, we regret to inform you that your seller application for <strong>${escapeHtml(shopName || "your shop")}</strong> could not be approved at this time.
    </p>
    
    ${reason ? `
    <div style="background-color: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="font-size: 11px; color: #991B1B; text-transform: uppercase; font-weight: 700;">Reason Provided</div>
      <div style="font-size: 13px; color: #B91C1C; margin-top: 4px;">${escapeHtml(reason)}</div>
    </div>
    ` : ""}
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-seller-rejected-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({ from: fromAddress, to: email, subject, html: htmlContent, messageId: uniqueMessageId });
      logEmail(email, "seller_rejected", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "seller_rejected", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "seller_rejected", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

// ─── 7. RIDER FLEET NOTIFICATIONS ───────────────────────────────────────────
export async function sendRiderApplicationSubmittedEmail(email, riderName, applicationId) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Delivery Team" <Mohallashop2026@gmail.com>';
  const subject = "MohallaShop Delivery Partner Application Received";
  const preheader = `Your delivery partner application RP-${String(applicationId).padStart(6, "0")} is under review.`;

  const contentHtml = `
    <h2 style="margin: 0 0 14px 0; color: #5B21F5; font-size: 19px; font-weight: 800;">
      Delivery Partner Application Submitted &#x1F6F5;
    </h2>
    <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
      Hello <strong>${escapeHtml(riderName || "Partner")}</strong>, thank you for applying to join the MohallaShop Delivery Fleet in Morena!
    </p>

    <div style="background-color: #F8F7FF; border: 1px solid #E4E0F5; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="font-size: 11px; color: #7C6FA0; text-transform: uppercase; font-weight: 700;">Rider Application ID</div>
      <div style="font-size: 18px; color: #5B21F5; font-weight: 800; font-family: monospace; margin-top: 2px;">RP-${String(applicationId).padStart(6, "0")}</div>
      <div style="margin-top: 10px; font-size: 11px; color: #7C6FA0; text-transform: uppercase; font-weight: 700;">Status</div>
      <div style="font-size: 13px; color: #D97706; font-weight: 700; margin-top: 2px;">● Document Verification in Progress</div>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-rider-app-${applicationId}-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({ from: fromAddress, to: email, subject, html: htmlContent, messageId: uniqueMessageId });
      logEmail(email, "rider_app_submitted", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "rider_app_submitted", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "rider_app_submitted", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

export async function sendRiderApprovedEmail(email, riderName) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Delivery Team" <Mohallashop2026@gmail.com>';
  const subject = "You're Approved! Welcome to MohallaShop Delivery Fleet 🎉";
  const preheader = "Your rider account has been approved. You can now toggle ON DUTY and accept delivery orders.";

  const contentHtml = `
    <h2 style="margin: 0 0 14px 0; color: #15803D; font-size: 19px; font-weight: 800;">
      Rider Account Approved! &#x1F6F5;
    </h2>
    <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
      Hello <strong>${escapeHtml(riderName || "Partner")}</strong>, congratulations! Your driving license and KYC documents have been verified.
    </p>

    <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="font-size: 13px; color: #166534; font-weight: 700;">✓ Fleet Status: Activated</div>
      <div style="font-size: 12px; color: #15803D; margin-top: 4px;">Sign in at partner.mohallashop.in, toggle your shift ON DUTY, and start earning per delivery.</div>
    </div>

    <div style="text-align: center; margin: 20px 0;">
      <a href="https://partner.mohallashop.in" style="display: inline-block; background-color: #5B21F5; color: #FFFFFF; font-weight: 700; font-size: 13px; padding: 11px 26px; border-radius: 8px; text-decoration: none;">
        Open Delivery Fleet App
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-rider-approved-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({ from: fromAddress, to: email, subject, html: htmlContent, messageId: uniqueMessageId });
      logEmail(email, "rider_approved", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "rider_approved", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "rider_approved", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

export async function sendRiderDeliveryAssignedEmail(email, riderName, order) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Delivery Fleet" <Mohallashop2026@gmail.com>';
  const orderNum = order.order_number || String(order.id);
  const subject = `🛵 New Delivery Assigned: #${orderNum} from ${order.shop_name || "Shop"}`;
  const preheader = `New delivery assigned. Pickup from ${order.shop_name || "Shop"} and deliver to customer.`;

  const contentHtml = `
    <h2 style="margin: 0 0 10px 0; font-size: 18px; font-weight: 800; color: #5B21F5;">
      New Delivery Assignment! 🛵
    </h2>
    <p style="margin: 0 0 14px 0; font-size: 14px; line-height: 1.6; color: #4B465C;">
      Hello <strong>${escapeHtml(riderName || "Rider Partner")}</strong>, you have accepted a new delivery:
    </p>

    <div style="background-color: #F8F7FF; border: 1.5px solid #DDD6FE; border-radius: 12px; padding: 14px 18px; margin: 16px 0;">
      <div style="font-size: 15px; font-weight: 800; color: #5B21F5;">Order #${escapeHtml(orderNum)}</div>
      <div style="font-size: 13px; font-weight: 700; color: #171329; margin-top: 6px;">Pickup: ${escapeHtml(order.shop_name || "Local Shop")}</div>
      <div style="font-size: 12px; color: #6B6580;">Address: ${escapeHtml(order.shop_address || "Civil Lines, Morena")}</div>
      <div style="font-size: 13px; font-weight: 700; color: #171329; margin-top: 8px;">Delivery Total: ₹${order.total}</div>
    </div>

    <div style="text-align: center; margin: 20px 0;">
      <a href="https://partner.mohallashop.in/active" style="display: inline-block; background-color: #5B21F5; color: #FFFFFF; font-weight: 700; font-size: 13px; padding: 10px 24px; border-radius: 8px; text-decoration: none;">
        Open Active Delivery Screen
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-rider-order-${order.id}-${Date.now()}@mohallashop.in>`;

  if (transporter && email) {
    try {
      const info = await transporter.sendMail({ from: fromAddress, to: email, subject, html: htmlContent, messageId: uniqueMessageId });
      logEmail(email, "rider_assigned", subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(email, "rider_assigned", subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(email, "rider_assigned", subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

// ─── 8. ADMIN ALERTS ─────────────────────────────────────────────────────────
export async function sendAdminAlertEmail(type, title, details = {}) {
  const adminEmail = process.env.ADMIN_ALERT_EMAIL || process.env.SMTP_USER || "Mohallashop2026@gmail.com";
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Security Alerts" <Mohallashop2026@gmail.com>';
  const subject = `[Admin Alert] ${title}`;
  const preheader = `Administrative alert: ${title}`;

  const detailsRows = Object.entries(details).map(([k, v]) => `
    <tr>
      <td style="padding: 6px 0; border-bottom: 1px solid #F1EFF8; font-size: 12px; color: #6B6580; text-transform: capitalize;">${escapeHtml(k.replace(/_/g, " "))}:</td>
      <td align="right" style="padding: 6px 0; border-bottom: 1px solid #F1EFF8; font-size: 12px; font-weight: 700; color: #171329;">${escapeHtml(String(v))}</td>
    </tr>
  `).join("");

  const contentHtml = `
    <div style="display: inline-block; background-color: #DC2626; color: #FFFFFF; font-size: 11px; font-weight: 700; padding: 4px 8px; border-radius: 4px; text-transform: uppercase; margin-bottom: 8px;">
      SYSTEM ALERT
    </div>
    <h2 style="margin: 0 0 10px 0; font-size: 17px; font-weight: 800; color: #171329;">
      ${escapeHtml(title)}
    </h2>
    <table width="100%" cellpadding="0" cellspacing="0" style="margin: 14px 0;">
      ${detailsRows}
    </table>
    <div style="text-align: center; margin: 18px 0;">
      <a href="https://mohallashop.in/admin" style="display: inline-block; background-color: #1E1B4B; color: #FFFFFF; font-weight: 700; font-size: 12px; padding: 10px 22px; border-radius: 6px; text-decoration: none;">
        Open Admin Control Center
      </a>
    </div>
  `;

  const htmlContent = buildEmailShell({ title: subject, preheader, contentHtml });
  const uniqueMessageId = `<ms-admin-${Date.now()}@mohallashop.in>`;

  if (transporter && adminEmail) {
    try {
      const info = await transporter.sendMail({ from: fromAddress, to: adminEmail, subject, html: htmlContent, messageId: uniqueMessageId });
      logEmail(adminEmail, "admin_alert_" + type, subject, info.messageId, "sent");
      return { success: true };
    } catch (e) {
      logEmail(adminEmail, "admin_alert_" + type, subject, uniqueMessageId, "failed", e.message);
    }
  } else {
    logEmail(adminEmail, "admin_alert_" + type, subject, uniqueMessageId, "simulated");
  }
  return { success: true };
}

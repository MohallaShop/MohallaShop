import nodemailer from "nodemailer";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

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
} catch (err) {
  // Ignore if already loaded or not supported
}

function getTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 465);
  const secure = process.env.SMTP_SECURE === "true" || port === 465;
  const user = (process.env.SMTP_USER || process.env.GMAIL_USER || "").trim();
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_PASS || "").replace(/\s+/g, "").trim();

  // If password is dummy/placeholder, treat SMTP as unconfigured so simulated OTP kicks in cleanly
  const isPlaceholder = !pass || pass.includes("changeme") || pass.includes("your-") || pass.length < 6;

  if (user && pass && !isPlaceholder) {
    return nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });
  }

  return null;
}

export function generateOtp() {
  return String(crypto.randomInt(100000, 1000000));
}

export async function sendOtpEmail(email, otp, name = "Valued Customer") {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop" <Mohallashop2026@gmail.com>';
  const replyToAddress = process.env.SMTP_USER || "Mohallashop2026@gmail.com";

  const htmlContent = `
<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>MohallaShop Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F8F7FC; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #171329;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F8F7FC; width: 100% !important; margin: 0; padding: 0;">
    <tr>
      <td align="center" style="padding: 28px 16px 36px 16px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 500px; background-color: #FFFFFF; border-radius: 16px; border: 1px solid #E6E2F5; overflow: hidden; box-shadow: 0 4px 16px rgba(108, 43, 217, 0.05);">
          <tr>
            <td style="height: 5px; background: linear-gradient(90deg, #6C2BD9 0%, #8B5CF6 100%); background-color: #6C2BD9;">&nbsp;</td>
          </tr>
          <tr>
            <td align="center" style="padding: 28px 24px 20px 24px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="width: 44px; height: 44px; background-color: #6C2BD9; border-radius: 12px; text-align: center; vertical-align: middle;">
                    <span style="font-size: 22px; font-weight: 900; color: #FFFFFF; line-height: 44px;">M</span>
                  </td>
                </tr>
              </table>
              <h1 style="margin: 10px 0 0 0; font-size: 22px; font-weight: 800; color: #171329; letter-spacing: -0.3px;">
                Mohalla<span style="color: #6C2BD9;">Shop</span>
              </h1>
              <p style="margin: 3px 0 0 0; font-size: 12px; font-weight: 600; color: #6B6580;">
                Apne Mohalle Ki Dukan &bull; mohallashop.in
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding: 0 28px;">
              <div style="height: 1px; background-color: #F1EFF8;">&nbsp;</div>
            </td>
          </tr>
          <tr>
            <td style="padding: 24px 28px 28px 28px; text-align: left;">
              <h2 style="margin: 0 0 10px 0; font-size: 17px; font-weight: 700; color: #171329;">
                Login Verification Code
              </h2>
              <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.6; color: #4B465C;">
                Namaste <strong>${escapeHtml(name)}</strong>, please use the following 6-digit one-time code to verify your MohallaShop account:
              </p>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F9F8FE; border: 1.5px solid #DDD6FE; border-radius: 12px; margin: 20px 0;">
                <tr>
                  <td align="center" style="padding: 20px 16px;">
                    <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px; color: #6C2BD9; margin-bottom: 8px;">
                      Your Verification Code
                    </div>
                    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Courier New', monospace; font-size: 36px; font-weight: 900; letter-spacing: 7px; color: #6C2BD9; line-height: 1.2;">
                      ${otp}
                    </div>
                  </td>
                </tr>
              </table>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F0FDF4; border: 1px solid #DCFCE7; border-radius: 8px; margin: 0 0 16px 0;">
                <tr>
                  <td style="padding: 10px 14px; text-align: center;">
                    <span style="font-size: 13px; font-weight: 600; color: #15803D;">
                      &#x23F1; This code is valid for 10 minutes only.
                    </span>
                  </td>
                </tr>
              </table>
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FFFBEB; border-left: 3px solid #F59E0B; border-radius: 6px; margin: 0 0 20px 0;">
                <tr>
                  <td style="padding: 10px 14px; text-align: left;">
                    <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #92400E;">
                      <strong>Security Notice:</strong> Never share this OTP with anyone. MohallaShop partners and customer support will never ask for your verification code.
                    </p>
                  </td>
                </tr>
              </table>
              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #6B6580;">
                If you did not request this verification code, you can safely ignore this email. Your account remains completely secure.
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #FAFAFD; padding: 20px 24px; border-top: 1px solid #F1EFF8; text-align: center;">
              <p style="margin: 0 0 4px 0; font-size: 12px; font-weight: 700; color: #171329;">
                MohallaShop &bull; Apne Mohalle Ki Dukan
              </p>
              <p style="margin: 0 0 6px 0; font-size: 11px; color: #6B6580; line-height: 1.4;">
                Civil Lines, Morena, Madhya Pradesh &mdash; 476001, India
              </p>
              <p style="margin: 0 0 8px 0; font-size: 11px; color: #6B6580; line-height: 1.4;">
                Official Website: <a href="https://mohallashop.in" style="color: #6C2BD9; text-decoration: none; font-weight: 600;">mohallashop.in</a> &bull; Support: <a href="mailto:Mohallashop2026@gmail.com" style="color: #6C2BD9; text-decoration: none;">Mohallashop2026@gmail.com</a>
              </p>
              <p style="margin: 0; font-size: 10px; color: #9E96B5; line-height: 1.4;">
                This is an automated transactional security notification. Replies to this automated mailbox are not monitored.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: fromAddress,
        to: email,
        replyTo: replyToAddress,
        subject: `MohallaShop: Your Verification Code is ${otp}`,
        text: `Namaste ${name},\n\nYour MohallaShop verification code is: ${otp}\n\nThis verification code is valid for 10 minutes.\n\nFor your security, never share this code with anyone. MohallaShop staff or delivery partners will never ask for your code.\n\n---\nMohallaShop | Apne Mohalle Ki Dukan\nhttps://mohallashop.in\nSupport: Mohallashop2026@gmail.com`,
        html: htmlContent,
        headers: {
          "Auto-Submitted": "auto-generated",
          "X-Auto-Response-Suppress": "All",
        }
      });
      console.log(`[EMAIL OTP] Sent OTP to ${email}:`, info.messageId);
      return { success: true, delivered: true, messageId: info.messageId };
    } catch (sendErr) {
      console.error(`[EMAIL OTP ERROR] Failed to send email to ${email}:`, sendErr.message);
      return { 
        success: false, 
        delivered: false, 
        simulated: true,
        otp,
        error: sendErr.message,
        smtpError: true 
      };
    }
  } else {
    // Transporter not configured in .env.local yet
    console.warn(`\n======================================================`);
    console.warn(`[EMAIL OTP - SMTP NOT CONFIGURED]`);
    console.warn(`Recipient: ${email}`);
    console.warn(`OTP Code : [ ${otp} ]`);
    console.warn(`To deliver directly to real inboxes, add SMTP_USER and SMTP_PASS (Gmail App Password) in .env.local`);
    console.warn(`======================================================\n`);
    
    return {
      success: true,
      delivered: false,
      simulated: true,
      otp,
      notice: "SMTP credentials not configured in .env.local yet. Code logged to server terminal.",
    };
  }
}

// ─── 1. Seller Application Submitted Email ─────────────────────────────────────
export async function sendSellerApplicationSubmittedEmail(email, sellerName, shopName, applicationId) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Seller Team" <Mohallashop2026@gmail.com>';
  const subject = "MohallaShop Seller Application Submitted";

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin: 0; padding: 0; background-color: #F8F7FF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8F7FF; padding: 30px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 540px; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #E4E0F5; overflow: hidden; box-shadow: 0 4px 20px rgba(91,33,245,0.06);">
          <tr><td style="height: 6px; background: #5B21F5;"></td></tr>
          <tr>
            <td style="padding: 28px 32px;">
              <h2 style="margin: 0 0 16px 0; color: #1E1B4B; font-size: 20px; font-weight: 800;">
                MohallaShop Seller Application
              </h2>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
                Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>,
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
                Your seller application for <strong>${escapeHtml(shopName || "your shop")}</strong> has been successfully submitted to MohallaShop.
              </p>
              
              <div style="background-color: #F8F7FF; border: 1px solid #E4E0F5; border-radius: 12px; padding: 16px 20px; margin: 18px 0;">
                <div style="font-size: 12px; color: #7C6FA0; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Application ID</div>
                <div style="font-size: 18px; color: #5B21F5; font-weight: 800; font-family: monospace; margin-top: 4px;">MS-${String(applicationId).padStart(6, "0")}</div>
                
                <div style="margin-top: 12px; font-size: 12px; color: #7C6FA0; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Current Status</div>
                <div style="font-size: 14px; color: #D97706; font-weight: 700; margin-top: 2px;">● Under Review</div>
              </div>

              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 12px 0;">
                Our team will review the information and documents submitted by you.
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 12px 0;">
                Once verification is completed, your seller account will be activated if approved. You do not need to submit the application again unless we request changes.
              </p>
              <p style="color: #7C6FA0; font-size: 13px; line-height: 1.6; margin: 20px 0 0 0;">
                Thank you,<br />
                <strong style="color: #1E1B4B;">MohallaShop Seller Team</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #FAF9FF; border-top: 1px solid #E4E0F5; padding: 14px 32px; text-align: center; color: #9E96B5; font-size: 11px;">
              MohallaShop Technologies Pvt. Ltd. • Aapki Apni Local Market
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  if (transporter && email) {
    try {
      await transporter.sendMail({ from: fromAddress, to: email, subject, html });
      console.log(`[EMAIL] Sent application submitted email to ${email}`);
      return { success: true };
    } catch (e) {
      console.warn(`[EMAIL ERROR] Failed to send submitted email to ${email}:`, e.message);
    }
  } else {
    console.log(`[EMAIL DISPATCH - SIMULATED] Application Submitted -> ${email} (App ID: MS-${applicationId})`);
  }
  return { success: true };
}

// ─── 2. Seller Approved Email ──────────────────────────────────────────────────
export async function sendSellerApprovedEmail(email, sellerName, shopName) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Seller Team" <Mohallashop2026@gmail.com>';
  const subject = "Your MohallaShop Seller Account Has Been Approved";

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin: 0; padding: 0; background-color: #F8F7FF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8F7FF; padding: 30px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 540px; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #E4E0F5; overflow: hidden; box-shadow: 0 4px 20px rgba(91,33,245,0.06);">
          <tr><td style="height: 6px; background: #16A34A;"></td></tr>
          <tr>
            <td style="padding: 28px 32px;">
              <h2 style="margin: 0 0 16px 0; color: #1E1B4B; font-size: 20px; font-weight: 800;">
                Congratulations! Your Seller Account is Approved
              </h2>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
                Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>,
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
                Great news! Your seller application for <strong>${escapeHtml(shopName || "your shop")}</strong> has been verified and approved by the MohallaShop administrator.
              </p>
              
              <div style="background-color: #F0FDF4; border: 1px solid #BBF7D0; border-radius: 12px; padding: 16px 20px; margin: 18px 0;">
                <div style="font-size: 14px; color: #15803D; font-weight: 700;">✓ Account Status: Active & Approved</div>
                <div style="font-size: 13px; color: #166534; margin-top: 4px;">You can now sign in to your Seller Dashboard to add products, manage inventory, and fulfill customer orders.</div>
              </div>

              <div style="text-align: center; margin: 24px 0;">
                <a href="https://mohallashop.in/seller" style="display: inline-block; background-color: #5B21F5; color: #FFFFFF; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 9999px; text-decoration: none; box-shadow: 0 4px 12px rgba(91,33,245,0.25);">
                  Open Seller Dashboard
                </a>
              </div>

              <p style="color: #7C6FA0; font-size: 13px; line-height: 1.6; margin: 20px 0 0 0;">
                Welcome to the MohallaShop merchant family!<br />
                <strong style="color: #1E1B4B;">MohallaShop Seller Team</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #FAF9FF; border-top: 1px solid #E4E0F5; padding: 14px 32px; text-align: center; color: #9E96B5; font-size: 11px;">
              MohallaShop Technologies Pvt. Ltd. • Aapki Apni Local Market
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  if (transporter && email) {
    try {
      await transporter.sendMail({ from: fromAddress, to: email, subject, html });
      console.log(`[EMAIL] Sent approval email to ${email}`);
      return { success: true };
    } catch (e) {
      console.warn(`[EMAIL ERROR] Failed to send approval email to ${email}:`, e.message);
    }
  } else {
    console.log(`[EMAIL DISPATCH - SIMULATED] Seller Approved -> ${email}`);
  }
  return { success: true };
}

// ─── 3. Seller Changes Requested Email ─────────────────────────────────────────
export async function sendSellerChangesRequestedEmail(email, sellerName, shopName, reason) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Seller Team" <Mohallashop2026@gmail.com>';
  const subject = "Changes Required in Your MohallaShop Seller Application";

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin: 0; padding: 0; background-color: #F8F7FF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8F7FF; padding: 30px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 540px; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #E4E0F5; overflow: hidden; box-shadow: 0 4px 20px rgba(91,33,245,0.06);">
          <tr><td style="height: 6px; background: #EAB308;"></td></tr>
          <tr>
            <td style="padding: 28px 32px;">
              <h2 style="margin: 0 0 16px 0; color: #1E1B4B; font-size: 20px; font-weight: 800;">
                Changes Required for Seller Verification
              </h2>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
                Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>,
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
                Our administrative verification team reviewed your application for <strong>${escapeHtml(shopName || "your shop")}</strong> and noted that some details require correction or updated documents.
              </p>
              
              <div style="background-color: #FEFCE8; border: 1px solid #FEF08A; border-radius: 12px; padding: 16px 20px; margin: 18px 0;">
                <div style="font-size: 12px; color: #854D0E; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Reason / Required Changes</div>
                <div style="font-size: 14px; color: #713F12; margin-top: 4px; font-weight: 600;">${escapeHtml(reason || "Please update your documents or business information.")}</div>
              </div>

              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 12px 0;">
                Please sign in to your seller portal to update the requested information and re-submit your application for review.
              </p>

              <div style="text-align: center; margin: 24px 0;">
                <a href="https://mohallashop.in/seller" style="display: inline-block; background-color: #5B21F5; color: #FFFFFF; font-weight: 700; font-size: 14px; padding: 12px 28px; border-radius: 9999px; text-decoration: none;">
                  Update Application
                </a>
              </div>

              <p style="color: #7C6FA0; font-size: 13px; line-height: 1.6; margin: 20px 0 0 0;">
                Thank you,<br />
                <strong style="color: #1E1B4B;">MohallaShop Seller Team</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #FAF9FF; border-top: 1px solid #E4E0F5; padding: 14px 32px; text-align: center; color: #9E96B5; font-size: 11px;">
              MohallaShop Technologies Pvt. Ltd. • Aapki Apni Local Market
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  if (transporter && email) {
    try {
      await transporter.sendMail({ from: fromAddress, to: email, subject, html });
      console.log(`[EMAIL] Sent changes requested email to ${email}`);
      return { success: true };
    } catch (e) {
      console.warn(`[EMAIL ERROR] Failed to send changes requested email to ${email}:`, e.message);
    }
  } else {
    console.log(`[EMAIL DISPATCH - SIMULATED] Changes Requested -> ${email} (Reason: ${reason})`);
  }
  return { success: true };
}

// ─── 4. Seller Rejected Email ──────────────────────────────────────────────────
export async function sendSellerRejectedEmail(email, sellerName, shopName, reason) {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaShop Seller Team" <Mohallashop2026@gmail.com>';
  const subject = "MohallaShop Seller Application Status Update";

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>${subject}</title></head>
<body style="margin: 0; padding: 0; background-color: #F8F7FF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #F8F7FF; padding: 30px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width: 540px; background-color: #FFFFFF; border-radius: 20px; border: 1px solid #E4E0F5; overflow: hidden; box-shadow: 0 4px 20px rgba(91,33,245,0.06);">
          <tr><td style="height: 6px; background: #DC2626;"></td></tr>
          <tr>
            <td style="padding: 28px 32px;">
              <h2 style="margin: 0 0 16px 0; color: #1E1B4B; font-size: 20px; font-weight: 800;">
                Seller Application Not Approved
              </h2>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 14px 0;">
                Hello <strong>${escapeHtml(sellerName || "Partner")}</strong>,
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
                Thank you for your interest in partnering with MohallaShop. After review, we regret to inform you that your seller application for <strong>${escapeHtml(shopName || "your shop")}</strong> could not be approved at this time.
              </p>
              
              ${reason ? `
              <div style="background-color: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px; padding: 16px 20px; margin: 18px 0;">
                <div style="font-size: 12px; color: #991B1B; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Rejection Reason</div>
                <div style="font-size: 14px; color: #B91C1C; margin-top: 4px;">${escapeHtml(reason)}</div>
              </div>
              ` : ""}

              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 12px 0;">
                If you have questions regarding this decision, you may contact our merchant support team.
              </p>

              <p style="color: #7C6FA0; font-size: 13px; line-height: 1.6; margin: 20px 0 0 0;">
                Regards,<br />
                <strong style="color: #1E1B4B;">MohallaShop Seller Verification Team</strong>
              </p>
            </td>
          </tr>
          <tr>
            <td style="background-color: #FAF9FF; border-top: 1px solid #E4E0F5; padding: 14px 32px; text-align: center; color: #9E96B5; font-size: 11px;">
              MohallaShop Technologies Pvt. Ltd. • Aapki Apni Local Market
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  if (transporter && email) {
    try {
      await transporter.sendMail({ from: fromAddress, to: email, subject, html });
      console.log(`[EMAIL] Sent rejection email to ${email}`);
      return { success: true };
    } catch (e) {
      console.warn(`[EMAIL ERROR] Failed to send rejection email to ${email}:`, e.message);
    }
  } else {
    console.log(`[EMAIL DISPATCH - SIMULATED] Seller Rejected -> ${email} (Reason: ${reason})`);
  }
  return { success: true };
}


import nodemailer from "nodemailer";
import fs from "node:fs";
import path from "node:path";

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
  const user = process.env.SMTP_USER || process.env.GMAIL_USER || "";
  const pass = process.env.SMTP_PASS || process.env.GMAIL_PASS || "";

  if (user && pass) {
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
  return String(Math.floor(100000 + Math.random() * 900000));
}

export async function sendOtpEmail(email, otp, name = "Valued Customer") {
  const transporter = getTransporter();
  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER || '"MohallaMart" <Mohallashop2026@gmail.com>';

  const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Your MohallaMart Verification Code</title>
</head>
<body style="margin: 0; padding: 0; background-color: #F6F5FD; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="min-width: 100%; background-color: #F6F5FD;">
    <tr>
      <td align="center" style="padding: 40px 16px;">
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 520px; background-color: #FFFFFF; border-radius: 24px; box-shadow: 0 10px 30px rgba(91, 33, 245, 0.08); overflow: hidden; border: 1px solid #E8E5F6;">
          
          <!-- Top Accent Bar -->
          <tr>
            <td style="height: 6px; background: linear-gradient(90deg, #5B21F5 0%, #7C3AED 50%, #A855F7 100%);"></td>
          </tr>

          <!-- Header Logo & Branding -->
          <tr>
            <td align="center" style="padding: 32px 32px 16px 32px;">
              <div style="display: inline-block; width: 56px; height: 56px; background: #EDE9FE; border-radius: 18px; text-align: center; line-height: 56px; font-size: 28px; box-shadow: 0 4px 12px rgba(91, 33, 245, 0.15);">
                🛍️
              </div>
              <h1 style="margin: 14px 0 0 0; color: #1A1A2E; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">
                MohallaMart
              </h1>
              <p style="margin: 4px 0 0 0; color: #7C6FA0; font-size: 13px; font-weight: 500;">
                Aapki Apni Local Market • 10-Min Fast Delivery
              </p>
            </td>
          </tr>

          <!-- Main Content -->
          <tr>
            <td style="padding: 12px 36px 32px 36px;">
              <div style="background: #FAF9FF; border: 1px solid #EDE9FE; border-radius: 16px; padding: 24px; text-align: center;">
                <p style="margin: 0 0 8px 0; color: #4A4560; font-size: 14px;">
                  Namaste <strong>${name}</strong>,
                </p>
                <p style="margin: 0 0 20px 0; color: #7C6FA0; font-size: 13px;">
                  Use the following One-Time Password (OTP) to securely log in or verify your MohallaMart account:
                </p>

                <!-- OTP Code Display -->
                <div style="background: #FFFFFF; border: 2px dashed #5B21F5; border-radius: 14px; padding: 16px 20px; display: inline-block; margin: 0 auto 16px auto;">
                  <span style="font-size: 34px; font-weight: 900; letter-spacing: 10px; color: #5B21F5; font-family: monospace; margin-left: 10px;">
                    ${otp}
                  </span>
                </div>

                <p style="margin: 0; color: #E11D48; font-size: 12px; font-weight: 600;">
                  ⏱️ This OTP is valid for 10 minutes only.
                </p>
              </div>

              <!-- Security Notice -->
              <div style="margin-top: 24px; padding: 14px 16px; background-color: #FFFBEB; border-left: 4px solid #F59E0B; border-radius: 8px;">
                <p style="margin: 0; color: #92400E; font-size: 12px; line-height: 1.5;">
                  <strong>Security Alert:</strong> Never share this OTP with anyone, including MohallaMart delivery partners or store support.
                </p>
              </div>

              <p style="margin: 24px 0 0 0; color: #9E96B5; font-size: 12px; text-align: center;">
                If you did not request this verification code, please ignore this email.
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #FAF9FF; border-top: 1px solid #E8E5F6; padding: 20px 32px; text-align: center;">
              <p style="margin: 0; color: #7C6FA0; font-size: 11px;">
                © ${new Date().getFullYear()} MohallaMart Technologies Pvt. Ltd. All rights reserved.
              </p>
              <p style="margin: 4px 0 0 0; color: #9E96B5; font-size: 10px;">
                Civil Lines, Morena, Madhya Pradesh — 476001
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
        subject: "MohallaMart Verification Code",
        text: `Your MohallaMart verification code is: ${otp}. This verification code is valid for 10 minutes. For your security, never share this code with anyone.`,
        html: htmlContent,
      });
      console.log(`[EMAIL OTP] Sent OTP to ${email}:`, info.messageId);
      return { success: true, delivered: true, messageId: info.messageId };
    } catch (sendErr) {
      console.error(`[EMAIL OTP ERROR] Failed to send email to ${email}:`, sendErr.message);
      return { 
        success: false, 
        delivered: false, 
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
                Hello <strong>${sellerName || "Partner"}</strong>,
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
                Your seller application for <strong>${shopName || "your shop"}</strong> has been successfully submitted to MohallaShop.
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
                Hello <strong>${sellerName || "Partner"}</strong>,
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
                Great news! Your seller application for <strong>${shopName || "your shop"}</strong> has been verified and approved by the MohallaShop administrator.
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
                Hello <strong>${sellerName || "Partner"}</strong>,
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
                Our administrative verification team reviewed your application for <strong>${shopName || "your shop"}</strong> and noted that some details require correction or updated documents.
              </p>
              
              <div style="background-color: #FEFCE8; border: 1px solid #FEF08A; border-radius: 12px; padding: 16px 20px; margin: 18px 0;">
                <div style="font-size: 12px; color: #854D0E; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Reason / Required Changes</div>
                <div style="font-size: 14px; color: #713F12; margin-top: 4px; font-weight: 600;">${reason || "Please update your documents or business information."}</div>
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
                Hello <strong>${sellerName || "Partner"}</strong>,
              </p>
              <p style="color: #4A4560; font-size: 14px; line-height: 1.6; margin: 0 0 16px 0;">
                Thank you for your interest in partnering with MohallaShop. After review, we regret to inform you that your seller application for <strong>${shopName || "your shop"}</strong> could not be approved at this time.
              </p>
              
              ${reason ? `
              <div style="background-color: #FEF2F2; border: 1px solid #FECACA; border-radius: 12px; padding: 16px 20px; margin: 18px 0;">
                <div style="font-size: 12px; color: #991B1B; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Rejection Reason</div>
                <div style="font-size: 14px; color: #B91C1C; margin-top: 4px;">${reason}</div>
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


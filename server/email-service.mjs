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

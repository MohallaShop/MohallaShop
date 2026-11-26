// Customer login template; the regression test keeps this bundled copy in sync.
const template = `<!DOCTYPE html PUBLIC "-//W3C//DTD XHTML 1.0 Transitional//EN" "http://www.w3.org/TR/xhtml1/DTD/xhtml1-transitional.dtd">
<html xmlns="http://www.w3.org/1999/xhtml" lang="en">
<head>
  <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="format-detection" content="telephone=no" />
  <meta name="color-scheme" content="light dark" />
  <meta name="supported-color-schemes" content="light dark" />
  <title>{{ .Token }} is your MohallaShop verification code</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td { font-family: Arial, Helvetica, sans-serif !important; }
  </style>
  <![endif]-->
  <style type="text/css">
    body {
      margin: 0 !important;
      padding: 0 !important;
      background-color: #F8F7FC !important;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
      -webkit-font-smoothing: antialiased;
      -webkit-text-size-adjust: 100%;
      -ms-text-size-adjust: 100%;
    }
    table {
      border-collapse: separate !important;
    }
    @media only screen and (max-width: 600px) {
      .card-wrap {
        width: 100% !important;
        border-radius: 12px !important;
      }
      .content-padding {
        padding: 24px 20px !important;
      }
      .otp-text {
        font-size: 32px !important;
        letter-spacing: 5px !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F8F7FC; color: #171329;">
  
  <!-- Spam-safe clean preheader (No zero-width padding) -->
  <div style="display: none; max-height: 0px; overflow: hidden; mso-hide: all; font-size: 1px; line-height: 1px; color: #FFFFFF; opacity: 0;">
    Your MohallaShop verification code is {{ .Token }}. Valid for 10 minutes. Please enter this code to securely sign in.
  </div>

  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F8F7FC; width: 100% !important; margin: 0; padding: 0;">
    <tr>
      <td align="center" style="padding: 28px 16px 36px 16px;">
        
        <!-- Main Card Container -->
        <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" class="card-wrap" style="max-width: 500px; background-color: #FFFFFF; border-radius: 16px; border: 1px solid #E6E2F5; overflow: hidden; box-shadow: 0 4px 16px rgba(108, 43, 217, 0.05);">
          
          <!-- Brand Accent Top Bar -->
          <tr>
            <td style="height: 5px; background: linear-gradient(90deg, #6C2BD9 0%, #8B5CF6 100%); background-color: #6C2BD9; font-size: 0; line-height: 0;">&nbsp;</td>
          </tr>

          <!-- Brand Header -->
          <tr>
            <td align="center" style="padding: 28px 24px 20px 24px;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0">
                <tr>
                  <td align="center" style="width: 44px; height: 44px; background-color: #6C2BD9; border-radius: 12px; text-align: center; vertical-align: middle;">
                    <span style="font-size: 22px; font-weight: 900; color: #FFFFFF; line-height: 44px; display: inline-block;">M</span>
                  </td>
                </tr>
              </table>
              <h1 style="margin: 10px 0 0 0; font-size: 22px; font-weight: 800; color: #171329; letter-spacing: -0.3px;">
                Mohalla<span style="color: #6C2BD9;">Shop</span>
              </h1>
              <p style="margin: 3px 0 0 0; font-size: 12px; font-weight: 600; color: #6B6580; letter-spacing: 0.2px;">
                Apne Mohalle Ki Dukan &bull; mohallashop.in
              </p>
            </td>
          </tr>

          <!-- Divider -->
          <tr>
            <td style="padding: 0 28px;">
              <div style="height: 1px; background-color: #F1EFF8; line-height: 1px; font-size: 0;">&nbsp;</div>
            </td>
          </tr>

          <!-- Email Body -->
          <tr>
            <td class="content-padding" style="padding: 24px 28px 28px 28px; text-align: left;">
              
              <h2 style="margin: 0 0 10px 0; font-size: 17px; font-weight: 700; color: #171329; line-height: 1.4;">
                Login Verification Code
              </h2>

              <p style="margin: 0 0 16px 0; font-size: 14px; line-height: 1.6; color: #4B465C;">
                Hello, we received a sign-in request for your MohallaShop account. Enter the 6-digit verification code below to proceed:
              </p>

              <!-- Anti-Spam Clean OTP Box -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F9F8FE; border: 1.5px solid #DDD6FE; border-radius: 12px; margin: 20px 0 20px 0;">
                <tr>
                  <td align="center" style="padding: 20px 16px;">
                    <div style="font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1.2px; color: #6C2BD9; margin-bottom: 8px;">
                      One-Time Password (OTP)
                    </div>
                    <div class="otp-text" style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Courier New', monospace; font-size: 36px; font-weight: 900; letter-spacing: 7px; color: #6C2BD9; line-height: 1.2;">
                      {{ .Token }}
                    </div>
                  </td>
                </tr>
              </table>

              <!-- Expiry Alert -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #F0FDF4; border: 1px solid #DCFCE7; border-radius: 8px; margin: 0 0 16px 0;">
                <tr>
                  <td style="padding: 10px 14px; text-align: center;">
                    <span style="font-size: 13px; font-weight: 600; color: #15803D;">
                      &#x23F1; This OTP is valid for 10 minutes only.
                    </span>
                  </td>
                </tr>
              </table>

              <!-- Security Notice (High Trust Signals for Anti-Spam AI) -->
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #FFFBEB; border-left: 3px solid #F59E0B; border-radius: 6px; margin: 0 0 20px 0;">
                <tr>
                  <td style="padding: 10px 14px; text-align: left;">
                    <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #92400E;">
                      <strong>Security Tip:</strong> Never share this OTP with anyone. MohallaShop support staff or delivery riders will never ask for your verification code.
                    </p>
                  </td>
                </tr>
              </table>

              <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #6B6580;">
                If you did not request this login code, you can safely ignore this email. Your MohallaShop account remains completely secure.
              </p>

            </td>
          </tr>

          <!-- Standard Transactional Footer (CAN-SPAM & Google/Yahoo 2026 Compliant) -->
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
                This is an automated transactional security notification sent to {{ .Email }}. Replies to this automated mailbox are not monitored.
              </p>
            </td>
          </tr>

        </table>
        <!-- End Main Card Container -->

      </td>
    </tr>
  </table>

</body>
</html>
`;

export function renderLoginOtpEmail(otp: string, email: string): string {
  if (!/^\d{6}$/.test(otp)) throw new Error("Invalid verification code");
  const escapedEmail = email.replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
  return template.replaceAll("{{ .Token }}", otp).replaceAll("{{ .Email }}", () => escapedEmail);
}

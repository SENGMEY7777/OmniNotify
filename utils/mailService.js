const transporter = require('../configs/mailler');
// The From address must match the Gmail account used by the SMTP transporter.
const senderAddress = process.env.MAIL_USER || process.env.EMAIL || 'vannsengmey748@gmail.com';

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#039;');

// send verification link mail
const sendVerificationEmail = async (to, token, fullName) => {
  const frontendUrl = (process.env.FRONTEND_URL || 'http://localhost:5173').replace(/\/$/, '');
  const verificationLink = `${frontendUrl}/verify-email?token=${encodeURIComponent(token)}`;
  const verifyUrl = verificationLink;
  const safeName = escapeHtml(fullName || 'there');
 
  await transporter.sendMail({
    from: `OmniNotify <${senderAddress}>`,
    to,
    subject: 'ផ្ទៀងផ្ទាត់អាសយដ្ឋាន Email របស់អ្នក - OmniNotify',
    text: [
      `សួស្តី ${fullName || 'there'},`,
      '',
      'សូមបើកតំណភ្ជាប់ខាងក្រោម ដើម្បីផ្ទៀងផ្ទាត់អាសយដ្ឋាន Email របស់អ្នក:',
      verifyUrl,
      '',
      'តំណភ្ជាប់នេះនឹងផុតសុពលភាពក្នុងរយៈពេល ៥ ម៉ោង។',
    ].join('\n'),
    html: `
      <div style="margin:0; padding:40px 16px; background:#f4f5f7; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#202124;">
        <div style="max-width:580px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:4px; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
          <!-- Brand Header -->
          <div style="padding:24px 36px; border-bottom:1px solid #f0f2f5;">
            <div style="font-size:24px; font-weight:800; letter-spacing:-0.5px; color:#e82127;">
              <span style="display:inline-block; width:10px; height:10px; background:#e82127; border-radius:50%; margin-right:6px; vertical-align:middle;"></span>OmniNotify
            </div>
          </div>
          <!-- Content Body -->
          <div style="padding:36px 36px 28px; font-size:14px; line-height:1.6; color:#374151;">
            <h1 style="margin:0 0 20px; font-size:24px; font-weight:800; line-height:1.25; color:#111827;">Verify your email address</h1>
            <p style="margin:0 0 16px; font-size:15px; line-height:1.6; color:#4b5563;">Hello <strong>${safeName}</strong>,</p>
            <p style="margin:0 0 28px; font-size:15px; line-height:1.6; color:#4b5563;">Please verify your email address to activate your OmniNotify account.</p>
            <div style="text-align:center; margin:32px 0;">
              <a href="${verifyUrl}" style="display:inline-block; background:#e82127; color:#ffffff; padding:14px 28px; text-decoration:none; font-size:15px; font-weight:700; border-radius:4px;">Verify email address</a>
            </div>
            <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#6b7280;">This verification link expires in <strong>5 hours</strong>.</p>
            <div style="margin:20px 0 0; padding-top:20px; border-top:1px solid #f0f2f5; font-size:14px; line-height:1.6; color:#6b7280;">If you did not create this account, you can safely ignore this email.</div>
          </div>
          <!-- Footer -->
          <div style="padding:22px 36px; background:#f9fafb; text-align:center; font-size:12px; line-height:1.6; color:#8a9099; border-top:1px solid #f0f2f5;">
            This is an automated message from OmniNotify.<br>&copy; ${new Date().getFullYear()} OmniNotify
          </div>
        </div>
      </div>`
  });
};

const sendOtpEmail = async (to, otp) => {
  const safeOtp = escapeHtml(otp);

  await transporter.sendMail({
    from: `OmniNotify <${senderAddress}>`,
    to,
    subject: "Your password reset OTP code",
    text: `Your password reset OTP code is: ${otp}. It expires in 5 minutes.\n\nIf you did not request a password reset, please ignore this email.`,
    html: `
      <div style="margin:0; padding:40px 16px; background:#f4f5f7; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#202124;">
        <div style="max-width:580px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:4px; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
          <!-- Brand Header -->
          <div style="padding:24px 36px; border-bottom:1px solid #f0f2f5;">
            <div style="font-size:24px; font-weight:800; letter-spacing:-0.5px; color:#e82127;">
              <span style="display:inline-block; width:10px; height:10px; background:#e82127; border-radius:50%; margin-right:6px; vertical-align:middle;"></span>OmniNotify
            </div>
          </div>

          <!-- Content Body -->
          <div style="padding:36px 36px 28px; font-size:14px; line-height:1.6; color:#374151;">
            <h1 style="margin:0 0 20px; font-size:26px; font-weight:800; line-height:1.25; color:#111827;">Your password reset OTP code</h1>
            <p style="margin:0 0 28px; font-size:15px; line-height:1.6; color:#4b5563;">Your password reset OTP code is: <strong>${safeOtp}</strong>. It expires in 5 minutes.</p>

            <!-- OTP Code Card -->
            <div style="margin:0 0 28px; padding:32px 24px; text-align:center; background:#f9fafb; border:1px solid #e5e7eb; border-radius:4px;">
              <div style="margin-bottom:12px; font-size:12px; font-weight:700; letter-spacing:2px; color:#6b7280;">PASSWORD RESET CODE</div>
              <div style="font-size:38px; line-height:1.2; font-weight:800; letter-spacing:8px; color:#111827;">${safeOtp}</div>
            </div>

            <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#4b5563;">This code expires in <strong>5 minutes</strong>.</p>
            <div style="margin:20px 0 0; padding-top:20px; border-top:1px solid #f0f2f5; font-size:14px; line-height:1.6; color:#6b7280;">If you did not request a password reset, please ignore this email.</div>
          </div>

          <!-- Footer -->
          <div style="padding:22px 36px; background:#f9fafb; text-align:center; font-size:12px; line-height:1.6; color:#8a9099; border-top:1px solid #f0f2f5;">
            This is an automated message from OmniNotify.<br>&copy; ${new Date().getFullYear()} OmniNotify
          </div>
        </div>
      </div>
    `,
  });
};

const sendNotificationEmail = async (to, title, message, metadata = {}) => {
  const escapeHtml = (value) => String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");

  const safeTitle = escapeHtml(title || "OmniNotify Alert");
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");

  let otpCode = metadata?.otp_code;
  if (!otpCode && (title.toUpperCase().includes('OTP') || message.toUpperCase().includes('OTP') || metadata?.event_type === 'OTP_VERIFICATION')) {
    const otpMatch = message.match(/(\b\d{6}\b)|(\b[A-Za-z0-9]{6}\b)/) || title.match(/(\b\d{6}\b)|(\b[A-Za-z0-9]{6}\b)/);
    if (otpMatch) {
      otpCode = otpMatch[0];
    }
  }

  const isOtp = Boolean(otpCode);
  const isTransaction = metadata && metadata.amount !== undefined;

  if (isOtp) {
    const safeOtp = escapeHtml(otpCode);
    const expires = escapeHtml(metadata?.expires_in_minutes || 5);
    const purpose = escapeHtml(metadata?.purpose || "verification");

    await transporter.sendMail({
      from: `OmniNotify <${senderAddress}>`,
      to,
      subject: title || 'Your verification OTP code',
      text: `Your verification OTP code is: ${otpCode}. It expires in ${expires} minutes.\n\nDo not share this code with anyone, including bank staff.`,
      html: `
        <div style="margin:0; padding:40px 16px; background:#f4f5f7; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#202124;">
          <div style="max-width:580px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:4px; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
            <!-- Brand Header -->
            <div style="padding:24px 36px; border-bottom:1px solid #f0f2f5;">
              <div style="font-size:24px; font-weight:800; letter-spacing:-0.5px; color:#e82127;">
                <span style="display:inline-block; width:10px; height:10px; background:#e82127; border-radius:50%; margin-right:6px; vertical-align:middle;"></span>OmniNotify
              </div>
            </div>

            <!-- Content Body -->
            <div style="padding:36px 36px 28px; font-size:14px; line-height:1.6; color:#374151;">
              <h1 style="margin:0 0 20px; font-size:26px; font-weight:800; line-height:1.25; color:#111827;">Your verification OTP code</h1>
              <p style="margin:0 0 28px; font-size:15px; line-height:1.6; color:#4b5563;">Your verification OTP code is: <strong>${safeOtp}</strong>. It expires in ${expires} minutes.</p>

              <!-- OTP Code Card -->
              <div style="margin:0 0 28px; padding:32px 24px; text-align:center; background:#f9fafb; border:1px solid #e5e7eb; border-radius:4px;">
                <div style="margin-bottom:12px; font-size:12px; font-weight:700; letter-spacing:2px; color:#6b7280;">VERIFICATION CODE</div>
                <div style="font-size:38px; line-height:1.2; font-weight:800; letter-spacing:8px; color:#111827;">${safeOtp}</div>
              </div>

              <p style="margin:0 0 20px; font-size:14px; line-height:1.6; color:#4b5563;">This code expires in <strong>${expires} minutes</strong>.</p>
              <div style="margin:20px 0 0; padding-top:20px; border-top:1px solid #f0f2f5; font-size:14px; line-height:1.6; color:#6b7280;">Do not share this code with anyone, including bank staff.</div>
            </div>

            <!-- Footer -->
            <div style="padding:22px 36px; background:#f9fafb; text-align:center; font-size:12px; line-height:1.6; color:#8a9099; border-top:1px solid #f0f2f5;">
              This is an automated message from OmniNotify.<br>&copy; ${new Date().getFullYear()} OmniNotify
            </div>
          </div>
        </div>`
    });
    return;
  }

  if (isTransaction) {
    const amount = Number(metadata.amount);
    const currency = escapeHtml(metadata.currency || "USD");
    const isCredit = amount >= 0;
    const amountColor = isCredit ? "#15803d" : "#dc2626";
    const amountFormatted = `${isCredit ? "" : "-"}${Math.abs(amount).toFixed(2)} ${currency}`;
    const account = escapeHtml(metadata.account_number || "****7890");
    const balance = metadata.remaining_balance === undefined || metadata.remaining_balance === null
      ? "-"
      : `${Number(metadata.remaining_balance).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
    const refId = escapeHtml(metadata.ref_id || `TXN-${Date.now()}`);
    const transactionTime = escapeHtml(metadata.transaction_time || new Date().toLocaleString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
      timeZone: "Asia/Phnom_Penh"
    }));

    await transporter.sendMail({
      from: `OmniNotify <${senderAddress}>`,
      to,
      subject: "🔔 Transaction Alert",
      text: `Amount: ${amountFormatted}\nAccount: ${account}\nRef ID: ${refId}\nTime: ${transactionTime}\n\nIf you did not authorize this transaction, please lock your card or contact support immediately.`,
      html: `
        <div style="margin:0; padding:40px 16px; background:#f4f5f7; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#202124;">
          <div style="max-width:580px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:4px; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
            <!-- Brand Header -->
            <div style="padding:24px 36px; border-bottom:1px solid #f0f2f5;">
              <div style="font-size:24px; font-weight:800; letter-spacing:-0.5px; color:#e82127;">
                <span style="display:inline-block; width:10px; height:10px; background:#e82127; border-radius:50%; margin-right:6px; vertical-align:middle;"></span>OmniNotify
              </div>
            </div>

            <!-- Content Body -->
            <div style="padding:36px 36px 28px; font-size:14px; line-height:1.6; color:#374151;">
              <h1 style="margin:0 0 20px; font-size:24px; font-weight:800; line-height:1.25; color:#111827;">🔔 Transaction Alert</h1>

              <div style="margin:0 0 20px; font-size:14px; line-height:1.7; color:#374151;">
                <div>Amount: <strong>${amountFormatted}</strong></div>
                <div>Account: <strong>${account}</strong></div>
                <div>Ref ID: <strong>${refId}</strong></div>
                <div>Time: <strong>${transactionTime}</strong></div>
              </div>

              <p style="margin:0 0 24px; font-size:14px; line-height:1.6; color:#4b5563;">
                If you did not authorize this transaction, please lock your card or contact support immediately.
              </p>

              <!-- Receipt Table (Exact Match) -->
              <table style="width:100%; border:1px solid #e5e7eb; border-collapse:collapse; background:#f9fafb; border-radius:4px; margin:0 0 24px;">
                <tr>
                  <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:500; color:#475569; text-align:left;">Amount</td>
                  <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:16px; font-weight:800; color:#15803d; text-align:right;">${amountFormatted}</td>
                </tr>
                <tr>
                  <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:500; color:#475569; text-align:left;">Account</td>
                  <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:800; color:#0f172a; text-align:right;">${account}</td>
                </tr>
                <tr>
                  <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:500; color:#475569; text-align:left;">Balance</td>
                  <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:800; color:#0f172a; text-align:right;">${balance}</td>
                </tr>
                <tr>
                  <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:500; color:#475569; text-align:left;">Ref ID</td>
                  <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:800; color:#0f172a; text-align:right;">${refId}</td>
                </tr>
                <tr>
                  <td style="padding:16px 20px; font-size:15px; font-weight:500; color:#475569; text-align:left;">Time</td>
                  <td style="padding:16px 20px; font-size:15px; font-weight:800; color:#0f172a; text-align:right;">${transactionTime}</td>
                </tr>
              </table>

              <!-- Footer Warning -->
              <div style="padding-top:20px; border-top:1px solid #e5e7eb; font-size:13px; line-height:1.6; color:#6b7280;">
                <div>If you did not authorize this transaction, please lock your card or contact support immediately.</div>
                <div style="margin-top:10px; font-size:16px; letter-spacing:3px; color:#9ca3af;">•••</div>
              </div>
            </div>
          </div>
        </div>`
    });
    return;
  }

  await transporter.sendMail({
    from: `OmniNotify <${senderAddress}>`,
    to,
    subject: title,
    text: message,
    html: `
      <div style="margin:0; padding:40px 16px; background:#f4f5f7; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#202124;">
        <div style="max-width:580px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:4px; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
          <!-- Brand Header -->
          <div style="padding:24px 36px; border-bottom:1px solid #f0f2f5;">
            <div style="font-size:24px; font-weight:800; letter-spacing:-0.5px; color:#e82127;">
              <span style="display:inline-block; width:10px; height:10px; background:#e82127; border-radius:50%; margin-right:6px; vertical-align:middle;"></span>OmniNotify
            </div>
          </div>
          <!-- Content Body -->
          <div style="padding:36px 36px 28px; font-size:14px; line-height:1.6; color:#374151;">
            <h1 style="margin:0 0 20px; font-size:24px; font-weight:800; line-height:1.25; color:#111827;">${safeTitle}</h1>
            <div style="margin:0 0 24px; font-size:14px; line-height:1.7; color:#374151; white-space:normal;">
              ${safeMessage}
            </div>
            <!-- Footer -->
            <div style="padding-top:20px; border-top:1px solid #e5e7eb; font-size:13px; line-height:1.6; color:#6b7280;">
              <div>If you have any questions, please contact OmniNotify Support.</div>
              <div style="margin-top:10px; font-size:16px; letter-spacing:3px; color:#9ca3af;">•••</div>
            </div>
          </div>
        </div>
      </div>`
  });
};

const sendLoginAlertEmail = async (email, fullName, ipAddress) => {
    const timeStr = new Date().toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
        timeZone: "Asia/Phnom_Penh"
    });
    const safeName = escapeHtml(fullName || 'there');
    const safeIp = escapeHtml(ipAddress || 'Unknown IP');

    const mailOptions = {
        from: `"OmniNotify Security" <${senderAddress}>`,
        to: email,
        subject: '🚨 [OmniNotify] Security Alert: New Login Detected',
        html: `
          <div style="margin:0; padding:40px 16px; background:#f4f5f7; font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif; color:#202124;">
            <div style="max-width:580px; margin:0 auto; background:#ffffff; border:1px solid #e5e7eb; border-radius:4px; box-shadow:0 1px 3px rgba(0,0,0,0.04);">
              <!-- Brand Header -->
              <div style="padding:24px 36px; border-bottom:1px solid #f0f2f5;">
                <div style="font-size:24px; font-weight:800; letter-spacing:-0.5px; color:#e82127;">
                  <span style="display:inline-block; width:10px; height:10px; background:#e82127; border-radius:50%; margin-right:6px; vertical-align:middle;"></span>OmniNotify
                </div>
              </div>
              <!-- Content Body -->
              <div style="padding:36px 36px 28px; font-size:14px; line-height:1.6; color:#374151;">
                <h1 style="margin:0 0 20px; font-size:24px; font-weight:800; line-height:1.25; color:#111827;">🚨 New Login Detected</h1>
                <p style="margin:0 0 16px; font-size:15px; line-height:1.6; color:#4b5563;">Hello <strong>${safeName}</strong>,</p>
                <p style="margin:0 0 24px; font-size:15px; line-height:1.6; color:#4b5563;">A new sign-in was detected for your OmniNotify account with the following details:</p>
                
                <table style="width:100%; border:1px solid #e5e7eb; border-collapse:collapse; background:#f9fafb; border-radius:4px; margin:0 0 24px;">
                  <tr>
                    <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:500; color:#475569; text-align:left;">Time</td>
                    <td style="padding:16px 20px; border-bottom:1px solid #e5e7eb; font-size:15px; font-weight:800; color:#0f172a; text-align:right;">${timeStr}</td>
                  </tr>
                  <tr>
                    <td style="padding:16px 20px; font-size:15px; font-weight:500; color:#475569; text-align:left;">IP Address</td>
                    <td style="padding:16px 20px; font-size:15px; font-weight:800; color:#0f172a; text-align:right;">${safeIp}</td>
                  </tr>
                </table>

                <div style="padding:16px 18px; background:#fef2f2; border:1px solid #fee2e2; border-radius:4px; font-size:14px; line-height:1.5; color:#991b1b; margin-bottom:20px;">
                  <strong>Security Warning:</strong> If you did not perform this login, please change your password immediately or lock your account.
                </div>

                <!-- Footer -->
                <div style="padding-top:20px; border-top:1px solid #e5e7eb; font-size:13px; line-height:1.6; color:#6b7280;">
                  <div>This is an automated security alert from OmniNotify.</div>
                  <div style="margin-top:10px; font-size:16px; letter-spacing:3px; color:#9ca3af;">•••</div>
                </div>
              </div>
            </div>
          </div>
        `
    };
    transporter.sendMail(mailOptions).catch(console.error);
};


module.exports = {
  sendVerificationEmail,
  sendOtpEmail,
  sendNotificationEmail,
  sendLoginAlertEmail
};

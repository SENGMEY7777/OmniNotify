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
  const verificationLink = `http://localhost:3000/api/auth/users/verify-email?token=${token}`;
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
      <div style="margin:0; padding:32px 12px; background:#f4f5f7; font-family:Arial,Helvetica,sans-serif; color:#202124;">
        <div style="max-width:640px; margin:0 auto; background:#fff; border:1px solid #e1e3e6;">
          <div style="padding:28px 36px; border-bottom:1px solid #e5e7eb;">
            <div style="font-size:30px; font-weight:700; letter-spacing:-1px; color:#e82127;">● OmniNotify</div>
          </div>
          <div style="padding:42px 48px 36px;">
            <h1 style="margin:0 0 24px; font-size:28px; line-height:1.25; color:#111827;">Verify your email address</h1>
            <p style="margin:0 0 18px; font-size:16px; line-height:1.6; color:#4b5563;">Hello <strong>${safeName}</strong>,</p>
            <p style="margin:0 0 28px; font-size:16px; line-height:1.6; color:#4b5563;">Please verify your email address to activate your OmniNotify account.</p>
            <div style="text-align:center; margin:32px 0;">
              <a href="${verifyUrl}" style="display:inline-block; background:#e82127; color:#fff; padding:15px 30px; text-decoration:none; font-size:16px; font-weight:700; border-radius:4px;">Verify email address</a>
            </div>
            <p style="margin:0; font-size:14px; line-height:1.6; color:#6b7280;">This verification link expires in <strong>5 hours</strong>.</p>
            <p style="margin:24px 0 0; padding-top:24px; border-top:1px solid #e5e7eb; font-size:14px; line-height:1.6; color:#6b7280;">If you did not create this account, you can safely ignore this email.</p>
          </div>
          <div style="padding:22px 36px; background:#f8f9fa; text-align:center; font-size:12px; line-height:1.5; color:#8a9099;">This is an automated message from OmniNotify.<br>&copy; ${new Date().getFullYear()} OmniNotify</div>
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
      <div style="margin:0;padding:32px 12px;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#202124;">
        <div style="max-width:640px;margin:0 auto;background:#fff;border:1px solid #e1e3e6;">
          <div style="padding:28px 36px;border-bottom:1px solid #e5e7eb;">
            <div style="font-size:30px;font-weight:700;letter-spacing:-1px;color:#e82127;">● OmniNotify</div>
          </div>
          <div style="padding:42px 48px 36px;">
            <h1 style="margin:0 0 24px;font-size:28px;line-height:1.25;color:#111827;">Your password reset OTP code</h1>
            <p style="margin:0 0 28px;font-size:16px;line-height:1.6;color:#4b5563;">Your password reset OTP code is: <strong>${safeOtp}</strong>. It expires in 5 minutes.</p>
            <div style="margin:0 0 28px;padding:24px;text-align:center;background:#f8f9fa;border:1px solid #d9dde3;">
              <div style="margin-bottom:10px;font-size:12px;font-weight:700;letter-spacing:2px;color:#6b7280;">PASSWORD RESET CODE</div>
              <div style="font-size:40px;line-height:1.2;font-weight:700;letter-spacing:8px;color:#111827;">${safeOtp}</div>
            </div>
            <p style="margin:0;font-size:14px;line-height:1.6;color:#6b7280;">This code expires in <strong>5 minutes</strong>.</p>
            <p style="margin:24px 0 0;padding-top:24px;border-top:1px solid #e5e7eb;font-size:14px;line-height:1.6;color:#6b7280;">If you did not request a password reset, please ignore this email.</p>
          </div>
          <div style="padding:22px 36px;background:#f8f9fa;text-align:center;font-size:12px;line-height:1.5;color:#8a9099;">This is an automated message from OmniNotify.<br>&copy; ${new Date().getFullYear()} OmniNotify</div>
        </div>
      </div>
    `,
  });
};

const sendNotificationEmail = async (to, title, message, metadata = {}) => {
  const escapeHtml = (value) => String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#039;");

  const safeTitle = escapeHtml(title);
  const safeMessage = escapeHtml(message).replace(/\r?\n/g, "<br>");
  const isTransaction = metadata && metadata.amount !== undefined;
  const isOtp = metadata && metadata.otp_code !== undefined;

  if (isOtp) {
    const otp = escapeHtml(metadata.otp_code);
    const expires = escapeHtml(metadata.expires_in_minutes || 5);
    const otpMessage = `Your verification OTP code is: ${otp}. It expires in ${expires} minutes.`;

    await transporter.sendMail({
      from: `OmniNotify <${senderAddress}>`,
      to,
      subject: 'Your verification OTP code',
      text: `Your verification OTP code\n\n${otpMessage}\n\nDo not share this code with anyone, including bank staff.`,
      html: `
        <div style="margin:0; padding:32px 12px; background:#f4f5f7; font-family:Arial,Helvetica,sans-serif; color:#202124;">
          <div style="max-width:640px; margin:0 auto; background:#fff; border:1px solid #e1e3e6;">
            <div style="padding:28px 36px; border-bottom:1px solid #e5e7eb;">
              <div style="font-size:30px; font-weight:700; letter-spacing:-1px; color:#e82127;">● OmniNotify</div>
            </div>
            <div style="padding:42px 48px 36px;">
              <h1 style="margin:0 0 24px; font-size:28px; line-height:1.25; color:#111827;">Your verification OTP code</h1>
              <p style="margin:0 0 28px; font-size:16px; line-height:1.6; color:#4b5563;">${otpMessage}</p>
              <div style="margin:0 0 28px; padding:24px; text-align:center; background:#f8f9fa; border:1px solid #d9dde3;">
                <div style="margin-bottom:10px; font-size:12px; font-weight:700; letter-spacing:2px; color:#6b7280;">VERIFICATION CODE</div>
                <div style="font-size:40px; line-height:1.2; font-weight:700; letter-spacing:8px; color:#111827;">${otp}</div>
              </div>
              <p style="margin:0; font-size:14px; line-height:1.6; color:#6b7280;">This code expires in <strong>${expires} minutes</strong>.</p>
              <p style="margin:24px 0 0; padding-top:24px; border-top:1px solid #e5e7eb; font-size:14px; line-height:1.6; color:#6b7280;">Do not share this code with anyone, including bank staff.</p>
            </div>
            <div style="padding:22px 36px; background:#f8f9fa; text-align:center; font-size:12px; line-height:1.5; color:#8a9099;">This is an automated message from OmniNotify.<br>&copy; ${new Date().getFullYear()} OmniNotify</div>
          </div>
        </div>`
    });
    return;
  }

  if (isTransaction) {
    const amount = Number(metadata.amount);
    const currency = escapeHtml(metadata.currency || "USD");
    const amountColor = amount < 0 ? "#111111" : "#18794e";
    const amountText = `${amount < 0 ? "-" : ""}${Math.abs(amount).toFixed(2)}`;
    const amountLabel = amount < 0 ? "Amount debited" : "Amount credited";
    const directionColor = amount < 0 ? "#f8d2d2" : "#d5f2df";
    const directionIcon = amount < 0 ? "↗" : "↙";
    const account = escapeHtml(metadata.account_number || "Unknown account");
    const balance = metadata.remaining_balance === undefined
      ? "-"
      : `${Number(metadata.remaining_balance).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ${currency}`;
    const refId = escapeHtml(metadata.ref_id || "-");
    const transactionTime = escapeHtml(metadata.transaction_time || "-");

    await transporter.sendMail({
      from: `OmniNotify <${senderAddress}>`,
      to,
      subject: title,
      text: message,
      html: `
        <div style="margin:0; padding:32px 12px; background:#f4f5f7; font-family:Arial,Helvetica,sans-serif; color:#202124;">
          <div style="max-width:640px; margin:0 auto; background:#fff; border:1px solid #e1e3e6;">
            <div style="padding:28px 36px; border-bottom:1px solid #e5e7eb;">
              <div style="font-size:30px; font-weight:700; letter-spacing:-1px; color:#e82127;">● OmniNotify</div>
            </div>
            <div style="padding:42px 48px 36px;">
              <h1 style="margin:0 0 24px; font-size:28px; line-height:1.25; color:#111827;">${safeTitle}</h1>
              <p style="margin:0 0 28px; font-size:16px; line-height:1.6; color:#4b5563;">${safeMessage}</p>
              <div style="margin:0 0 28px; padding:22px 24px; background:#f8f9fa; border:1px solid #d9dde3; font-size:16px; color:#4b5563;">
                <div style="padding:0 0 16px; border-bottom:1px solid #e1e4e8;"><span>Amount</span><strong style="float:right; color:${amountColor};">${amountText} ${currency}</strong></div>
                <div style="padding:16px 0; border-bottom:1px solid #e1e4e8;"><span>Account</span><strong style="float:right; color:#111827;">${account}</strong></div>
                <div style="padding:16px 0; border-bottom:1px solid #e1e4e8;"><span>Balance</span><strong style="float:right; color:#111827;">${balance}</strong></div>
                <div style="padding:16px 0; border-bottom:1px solid #e1e4e8;"><span>Ref ID</span><strong style="float:right; color:#111827;">${refId}</strong></div>
                <div style="padding:16px 0 0;"><span>Time</span><strong style="float:right; color:#111827;">${transactionTime}</strong></div>
                <div style="clear:both;"></div>
              </div>
              <p style="margin:0; padding-top:24px; border-top:1px solid #e5e7eb; font-size:14px; line-height:1.6; color:#6b7280;">If you did not authorize this transaction, please lock your card or contact support immediately.</p>
            </div>
            <div style="padding:22px 36px; background:#f8f9fa; text-align:center; font-size:12px; line-height:1.5; color:#8a9099;">This is an automated message from OmniNotify.<br>&copy; ${new Date().getFullYear()} OmniNotify</div>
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
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1f2937;">
        <div style="background: #1d4ed8; color: #fff; padding: 18px 24px; border-radius: 8px 8px 0 0;">
          <h2 style="margin: 0; font-size: 22px;">${safeTitle}</h2>
        </div>
        <div style="border: 1px solid #e5e7eb; border-top: 0; padding: 24px; line-height: 1.7;">
          <p style="margin: 0; white-space: normal;">${safeMessage}</p>
        </div>
        <p style="font-size: 12px; color: #6b7280; text-align: center; margin-top: 16px;">
          This is an automated notification from OmniNotify.
        </p>
      </div>`
  });
};

const sendLoginAlertEmail = async (email, fullName, ipAddress) => {
    const mailOptions = {
        from: `"OmniNotify Security" <${senderAddress}>`,
        to: email,
        subject: 'ដំណឹងសុវត្ថិភាព៖ មានការចូលប្រើប្រាស់គណនីរបស់អ្នក',
        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto;">
                <h2>សួស្តី ${fullName},</h2>
                <p>យើងបានរកឃើញថាមានការ Login ចូលគណនីរបស់អ្នកនៅពេលនេះ។</p>
                <ul>
                    <li><strong>ពេលវេលា:</strong> ${new Date().toLocaleString()}</li>
                    <li><strong>IP Address:</strong> ${ipAddress}</li>
                </ul>
                <p style="color: red;">ប្រសិនបើនេះមិនមែនជាអ្នកទេ សូមផ្លាស់ប្តូរលេខសម្ងាត់របស់អ្នកជាបន្ទាន់!</p>
            </div>
        `
    };
    transporter.sendMail(mailOptions).catch(console.error);
};


// send otp mail
// const sendOTPEmail = async (to, otp, userName) => {
//   await transporter.sendMail({
//     from: `OmniNotify <noreply@omninotify.com>`,
//     to,
//     subject: 'Your Password Reset Code',
//     html: `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <style>
//         .container { font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e1e1e1; border-radius: 10px; }
//         .header { text-align: center; color: #4F46E5; }
//         .otp-box { 
//           background-color: #f3f4f6; 
//           border: 2px dashed #4F46E5; 
//           border-radius: 8px; 
//           padding: 20px; 
//           text-align: center; 
//           margin: 20px 0;
//           font-size: 32px;
//           font-weight: bold;
//           letter-spacing: 5px;
//           color: #111827;
//         }
//         .footer { font-size: 12px; color: #888; text-align: center; margin-top: 30px; }
//       </style>
//     </head>
//     <body>
//       <div class="container">
//         <div class="header">
//           <h1>Password Reset Request</h1>
//         </div>
//         <h4>Hi <strong>${userName}</strong>,</h4>
//         <p>You requested to reset your password. This code is valid for <strong>5 minutes</strong>.</p>
        
//         <div class="otp-box">
//           ${otp}
//         </div>
        
//         <p>If you did not request this, please ignore this email or contact support if you have concerns.</p>
        
//         <div class="footer" style="justify-content: center;">
//           <p>&copy; ${new Date().getFullYear()} OmniNotify. All rights reserved.</p>
//         </div>
//       </div>
//     </body>
//     </html>
//     `
//   });
// };

// // send reset link mail
// const sendResetLinkEmail = async (to, token) => {
//   const resetLink = `${dbConfig.appUrl}/api/v1/g2/admin-acc/auth-ctr/verify-reset-password?token=${token}`;

//   await transporter.sendMail({
//     from: `OmniNotify <noreply@omninotify.com>`,
//     to,
//     subject: 'Reset your password',
//     html: `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <style>
//         .container {
//           font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
//           line-height: 1.6;
//           color: #333;
//           max-width: 600px;
//           margin: 0 auto;
//           padding: 20px;
//           border: 1px solid #e1e1e1;
//           border-radius: 10px;
//         }
//         .header { text-align: center; padding-bottom: 20px; }
//         .button-container { text-align: center; margin: 30px 0; }
//         .button {
//           background-color: #4F46E5;
//           color: white !important;
//           padding: 12px 24px;
//           text-decoration: none;
//           border-radius: 5px;
//           font-weight: bold;
//           display: inline-block;
//         }
//         .footer { font-size: 12px; color: #888; text-align: center; margin-top: 30px; }
//         .link-alt { word-break: break-all; font-size: 11px; color: #999; }
//       </style>
//     </head>
//     <body>
//       <div class="container">
//         <div class="header">
//           <h2 style="color: #4F46E5;">Password Reset Request</h2>
//         </div>
//         <p>Hello,</p>
//         <p>We received a request to reset the password for your account. Click the button below to choose a new password:</p>
        
//         <div class="button-container">
//           <a href="${resetLink}" class="button">Reset Password</a>
//         </div>
        
//         <p>This secure link will <strong>expire in 15 minutes</strong>. If you did not make this request, your password will remain secure and you can safely ignore this message.</p>
        
//         <div class="footer">
//           <p>&copy; ${new Date().getFullYear()} OmniNotify. All rights reserved.</p>
//           <p class="link-alt">Trouble with the button? Copy and paste this URL into your browser:<br>
//           ${resetLink}</p>
//         </div>
//       </div>
//     </body>
//     </html>
//     `
//   });
// };

// // send password reset success alert
// const sendPasswordResetSuccessEmail = async (to) => {
//   await transporter.sendMail({
//     from: `OmniNotify <noreply@omninotify.com>`,
//     to,
//     subject: 'Security Notice: Password Changed Successfully',
//     html: `
//     <!DOCTYPE html>
//     <html>
//     <head>
//       <style>
//         .container {
//           font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
//           line-height: 1.6;
//           color: #333;
//           max-width: 600px;
//           margin: 0 auto;
//           padding: 20px;
//           border: 1px solid #e1e1e1;
//           border-radius: 10px;
//         }
//         .header { text-align: center; padding-bottom: 20px; color: #10B981; }
//         .footer { font-size: 12px; color: #888; text-align: center; margin-top: 30px; }
//         .warning-box {
//           background-color: #FEF2F2;
//           border-left: 4px solid #EF4444;
//           padding: 15px;
//           margin-top: 20px;
//           border-radius: 4px;
//         }
//       </style>
//     </head>
//     <body>
//       <div class="container">
//         <div class="header">
//           <h2>Password Updated Successfully</h2>
//         </div>
//         <p>Hello,</p>
//         <p>This is a confirmation notice that the password for your account has been successfully changed.</p>
//         <p>You can now use your new password to log in to your dashboard.</p>
        
//         <div class="warning-box">
//           <strong style="color: #991B1B;">Didn't do this?</strong>
//           <p style="margin: 5px 0 0 0; color: #7F1D1D; font-size: 14px;">
//             If you did not make this change, please contact your System Administrator immediately to freeze your account.
//           </p>
//         </div>
        
//         <div class="footer">
//           <p>&copy; ${new Date().getFullYear()} OmniNotify. All rights reserved.</p>
//         </div>
//       </div>
//     </body>
//     </html>
//     `
//   });
// };

module.exports = {
  sendVerificationEmail,
  sendOtpEmail,
  sendNotificationEmail,
  sendLoginAlertEmail
};

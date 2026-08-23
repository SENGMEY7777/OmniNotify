const transporter = require('../configs/mailler');
// The From address must match the Gmail account used by the SMTP transporter.
const senderAddress = process.env.EMAIL;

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
      <div style="font-family: 'Khmer OS Siemreap', Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e0e0e0; border-radius: 8px; overflow: hidden;">
        <div style="background: #4F46E5; padding: 20px; text-align: center;">
          <h1 style="color: #fff; margin: 0;">សូមស្វាគមន៍មកកាន់ OmniNotify!</h1>
        </div>
        <div style="padding: 30px;">
          <p>សួស្តី <strong>${safeName}</strong>,</p>
          <p>អរគុណសម្រាប់ការចុះឈ្មោះ! សូមចុចប៊ូតុងខាងក្រោមដើម្បីផ្ទៀងផ្ទាត់អាសយដ្ឋាន Email របស់អ្នក និងចាប់ផ្តើមប្រើប្រាស់គណនី។</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${verifyUrl}" style="background: #4F46E5; color: #fff; padding: 14px 32px; text-decoration: none; border-radius: 6px; font-size: 16px; font-weight: bold;">
              ផ្ទៀងផ្ទាត់អាសយដ្ឋាន Email
            </a>
          </div>
          <p>តំណភ្ជាប់នេះនឹង <strong>ផុតសុពលភាពក្នុងរយៈពេល ៥ ម៉ោង</strong>។ ប្រសិនបើអ្នកមិនបានបង្កើតគណនីនេះទេ សូមព្រងើយកន្តើយចំពោះសារនេះ។</p>
          <hr style="border: none; border-top: 1px solid #e0e0e0; margin: 20px 0;">
          <p style="font-size: 12px; color: #999; text-align: center;">
            &copy; ${new Date().getFullYear()} OmniNotify។ រក្សាសិទ្ធិគ្រប់យ៉ាង។<br>
            ប្រសិនបើប៊ូតុងមិនដំណើរការ សូមចម្លងតំណភ្ជាប់ខាងក្រោមដាក់ក្នុង Browser៖<br>
            <a href="${verifyUrl}" style="color: #4F46E5; font-size: 11px;">${verifyUrl}</a>
          </p>
        </div>
      </div>`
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
        <div style="font-family: Arial, sans-serif; width: 100%; max-width: 680px; box-sizing: border-box; margin: 0 auto; padding: 42px; color: #555; background: #fff; border: 1px solid #dedede; border-radius: 28px;">
          <div style="display: flex; align-items: center; padding-bottom: 34px; border-bottom: 1px solid #e5e5e5;">
            <div style="width: 72px; height: 72px; line-height: 72px; text-align: center; background: #cfe3fb; border-radius: 18px; color: #14549a; font-size: 34px;">♜</div>
            <div style="padding-left: 22px;">
              <div style="font-size: 30px; line-height: 1.1; color: #111; font-weight: 500;">OmniNotify</div>
              <div style="font-size: 22px; line-height: 1.25; color: #888;">Transaction alert</div>
            </div>
          </div>

          <div style="text-align: center; padding: 48px 0 44px;">
            <div style="width: 88px; height: 88px; line-height: 88px; margin: 0 auto 28px; background: ${directionColor}; border-radius: 50%; color: #963333; font-size: 44px;">${directionIcon}</div>
            <div style="font-size: 25px; margin-bottom: 18px;">${amountLabel}</div>
            <div style="font-size: 56px; line-height: 1; color: ${amountColor}; font-weight: 700;">${amountText} <span style="font-size: 30px; font-weight: 400;">${currency}</span></div>
          </div>

          <div style="padding: 20px 28px; background: #fcfcfc; border-radius: 22px; font-size: 22px;">
            <div style="display: flex; justify-content: space-between; padding: 0 0 20px; border-bottom: 1px solid #e1e1e1;"><span>Account</span><strong style="color: #111;">${account}</strong></div>
            <div style="display: flex; justify-content: space-between; padding: 20px 0; border-bottom: 1px solid #e1e1e1;"><span>Balance</span><strong style="color: #111;">${balance}</strong></div>
            <div style="display: flex; justify-content: space-between; padding: 20px 0; border-bottom: 1px solid #e1e1e1;"><span>Ref ID</span><strong style="color: #111;">${refId}</strong></div>
            <div style="display: flex; justify-content: space-between; padding: 20px 0 0;"><span>Time</span><strong style="color: #111;">${transactionTime}</strong></div>
          </div>

          <div style="margin-top: 34px; padding: 22px 28px; background: #ffe0a3; border-radius: 18px; color: #754500; font-size: 20px; line-height: 1.45;">
            ⚠ &nbsp; Didn’t recognize this transaction? Lock your card or contact support right away.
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
  sendNotificationEmail,
  sendLoginAlertEmail
};

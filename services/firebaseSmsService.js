const axios = require('axios');
require('dotenv').config();

const formatPhoneNumber = (phoneNumber) => {
  let formattedPhone = String(phoneNumber || '').trim().replace(/[\s()-]/g, '');
  if (formattedPhone.startsWith('0')) formattedPhone = `+855${formattedPhone.slice(1)}`;
  if (!formattedPhone.startsWith('+')) formattedPhone = `+${formattedPhone}`;
  if (!/^\+[1-9]\d{7,14}$/.test(formattedPhone)) {
    throw new Error('Phone number must be a valid international number');
  }
  return formattedPhone;
};

/**
 * Requests a Firebase Phone Auth verification SMS.
 * Firebase requires a client-generated reCAPTCHA token for this request.
 */
const sendFirebaseVerificationSms = async (phoneNumber, recaptchaToken) => {
  const apiKey = process.env.FIREBASE_WEB_API_KEY;

  if (!apiKey) {
    throw new Error('FIREBASE_WEB_API_KEY is missing in .env');
  }
  if (!recaptchaToken) {
    throw new Error('recaptchaToken is required for Firebase phone verification');
  }

  const formattedPhone = formatPhoneNumber(phoneNumber);

  try {
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:sendVerificationCode?key=${apiKey}`;
    const response = await axios.post(url, {
      phoneNumber: formattedPhone,
      recaptchaToken,
    });

    return {
      success: true,
      provider: 'FIREBASE',
      phoneNumber: formattedPhone,
      sessionInfo: response.data.sessionInfo,
    };
  } catch (error) {
    const message = error.response?.data?.error?.message || error.message;
    throw new Error(`Firebase SMS failed: ${message}`);
  }
};

const verifyFirebaseSmsCode = async (sessionInfo, verificationCode) => {
  const apiKey = process.env.FIREBASE_WEB_API_KEY;
  if (!apiKey) throw new Error('FIREBASE_WEB_API_KEY is missing in .env');
  if (!sessionInfo || !/^\d{6}$/.test(String(verificationCode || ''))) {
    throw new Error('sessionInfo and a 6-digit verification code are required');
  }

  try {
    const response = await axios.post(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPhoneNumber?key=${apiKey}`,
      { sessionInfo, code: String(verificationCode) }
    );
    return { success: true, provider: 'FIREBASE', idToken: response.data.idToken, localId: response.data.localId };
  } catch (error) {
    const message = error.response?.data?.error?.message || error.message;
    throw new Error(`Firebase SMS verification failed: ${message}`);
  }
};

module.exports = {
  formatPhoneNumber,
  sendFirebaseVerificationSms,
  verifyFirebaseSmsCode,
};

import dotenv from 'dotenv';
dotenv.config();
const config = {
  OTP_LENGTH: Number(process.env.OTP_LENGTH),
  PORT: process.env.PORT,
  URL: process.env.URL,
  FRONTEND_URL: process.env.FRONTEND_URL,
  ACCESS_SECRET_KEY: process.env.ACCESS_SECRET_KEY,
  REFRESH_SECRET_KEY: process.env.REFRESH_SECRET_KEY,
  NODE_MAILER_PASSWORD: process.env.NODE_MAILER_PASSWORD,
  NODE_MAILER_EMAIL: process.env.NODE_MAILER_EMAIL,
  RAZORPAY_KEY_ID: process.env.RAZORPAY_KEY_ID,
  RAZORPAY_KEY_SECRET: process.env.RAZORPAY_KEY_SECRET,
  NODE_ENV: process.env.NODE_ENVIRONMENT,
  FILE_SIZE_MULTIPLE: process.env.FILE_SIZE_MULTIPLE,
  API_BASE_URL: process.env.API_BASE_URL,
};
export default config;

import config from "../config/config";
import otpGenerator from "otp-generator";
function generateOtp() {
  return otpGenerator.generate(config.OTP_LENGTH, {
    upperCaseAlphabets: false,
    lowerCaseAlphabets: false,
    specialChars: false,
  });
}

export default generateOtp;

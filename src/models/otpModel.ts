import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import OtpInterface from "../interface/otpInterface";

const { Schema } = mongoose;

const otpSchema = new Schema<OtpInterface>(
  {
    email: { type: String, lowercase: true, required: true },
    otp: { type: String },
  },
  { timestamps: true }
);

const Otp = mongoose.model("otpData", otpSchema);

export default Otp;

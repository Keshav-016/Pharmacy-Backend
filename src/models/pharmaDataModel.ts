import mongoose from "mongoose";
import { PharmaInterface } from "../interface/pharmaInterface";

const pharmacyDataSchema = new mongoose.Schema<PharmaInterface>(
  {
    name: {
      type: String,
      required: true,
    },
    registration_no: {
      type: String,
      required: true,
      unique: true,
    },
    address: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "address",
    },
    certificates: [
      {
        type: String,
        required: true,
      },
    ],
    rating: {
      type: Number,
    },
    isApproved: {
      type: Boolean,
      default: false,
      required: true,
    },
  },
  { timestamps: true }
);

pharmacyDataSchema.index({ location: "2dsphere" });
const Pharmacy = mongoose.model("pharmacy", pharmacyDataSchema);

export default Pharmacy;

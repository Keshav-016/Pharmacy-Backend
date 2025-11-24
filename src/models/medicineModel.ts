import mongoose from "mongoose";
import { MedicineInterface } from "../interface/medicineInterface";

const medicineSchema = new mongoose.Schema({
  images: [{ type: String, required: true }],
  name: { type: String, required: true },
  price: { type: Number, required: true },
  isDiscounted: { type: Boolean, default: false },
  manufacturerName: { type: String, required: true },
  type: { type: String, default: "allopathy" },
  packSizeLabel: { type: String, required: true },
  compositions: [{ type: String, required: true }],
});

const Medicine = mongoose.model<MedicineInterface>("medicines", medicineSchema);
export default Medicine;

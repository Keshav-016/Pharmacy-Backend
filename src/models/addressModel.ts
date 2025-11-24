import mongoose, { Schema } from "mongoose";
import { FullAddressInterface } from "../interface/addressInterface";
import { AddressType } from "../enum/addressType";

const addressSchema = new Schema(
  {
    address: {
      building: { type: String, required: true },
      area: { type: String, required: true },
      pincode: { type: Number, required: true },
      city: { type: String, required: true },
      state: { type: String, required: true },
      country: { type: String, required: true },
    },
    location: {
      type: {
        type: String,
        default: "Point",
      },
      coordinates: {
        type: [Number],
        required: true,
      },
    },
    receiverName: {
      type: String,
    },
    phone: {
      type: String,
    },
    type: {
      type: String,
      enum: AddressType,
    },
  },
  { timestamps: true }
);

addressSchema.index({ location: "2dsphere" });
const AddressModel = mongoose.model<FullAddressInterface>(
  "address",
  addressSchema
);

export default AddressModel;

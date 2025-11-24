import mongoose, { Schema } from "mongoose";
import { QuotationInterface } from "../interface/quotationInterface";
import { QuotationStatusEnum } from "../enum/quotationStatusEnum";

const quotationSchema = new Schema(
  {
    pharmacist: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "order",
      required: true,
    },
    medicines: [
      {
        medicineId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "medicines",
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
        isAvailable: {
          type: Boolean,
          required: true,
        },
      },
    ],
    notes: {
      type: String,
    },
    discount: {
      type: Number,
    },
    deliveryDate: {
      type: Date,
      required: true,
    },
    deliverySlot: {
      type: Number,
      required: true,
      enum: [1, 2],
    },
    price: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: QuotationStatusEnum,
      default: QuotationStatusEnum.PENDING,
    },
  },
  { timestamps: true }
);

const QuotationModel = mongoose.model<QuotationInterface>(
  "quotation",
  quotationSchema
);
export default QuotationModel;

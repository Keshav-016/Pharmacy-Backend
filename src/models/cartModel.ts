import mongoose from "mongoose";
import { CartInterface } from "../interface/cartInterface";
const { Schema } = mongoose;

const cartSchema = new Schema(
  {
    customerId: { type: String, require: true },
    cartItems: [
      {
        medicineId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "medicines",
          required: true,
        },
        quantity: {
          type: Number,
        },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

const CartModel = mongoose.model<CartInterface>("cart", cartSchema);
export default CartModel;

import mongoose from "mongoose";
import { RoleEnum } from "../enum/roleEnum";
import { UserInterface } from "../interface/userInterface";
import Address from "./addressModel";
import Cart from "./cartModel";

const { Schema } = mongoose;

const userSchema = new Schema(
  {
    role: { type: String, enum: RoleEnum },
    name: { type: String },
    email: { type: String },
    password: { type: String },
    phone: { type: String },
    image: { type: String },
    addresses: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "address",
        default: undefined
      },
    ],
    pharmacy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "pharmacy",
    },
    isBlocked: { type: Boolean },
  },
  { timestamps: true }
);

userSchema.post("findOneAndDelete", async (user) => {
  try {
    if (user) {
      await Address.deleteMany({ _id: { $in: user.addresses } });
      await Cart.findOneAndDelete({ customerId: user._id });
    }
  } catch (err) {
    console.log(err);
  }
});
const UserModel = mongoose.model<UserInterface>("user", userSchema);
export default UserModel;

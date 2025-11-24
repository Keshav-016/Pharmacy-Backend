import { OrderStatus } from '../enum/orderStatus';
import { OrderInterface } from '../interface/orderInterface';
import mongoose, { Schema } from 'mongoose';

const orderSchema = new Schema(
  {
    customer: {
      type: Schema.Types.ObjectId,
      ref: 'user',
      required: true,
    },
    medicines: [
      {
        medicineId: {
          type: Schema.Types.ObjectId,
          ref: 'medicines',
          required: true,
        },
        quantity: {
          type: Number,
          required: true,
        },
      },
    ],
    prescriptions: [
      {
        type: String,
      },
    ],
    status: {
      type: String,
      enum: OrderStatus,
      default: OrderStatus.PENDING,
    },
    address: {
      type: Schema.Types.ObjectId,
      ref: 'address',
    },
    quotation: {
      type: Schema.Types.ObjectId,
      ref: 'quotation',
    },
  },
  { timestamps: true }
);

orderSchema.index({ location: '2dsphere' });
const orderModel = mongoose.model<OrderInterface>('order', orderSchema);
export default orderModel;

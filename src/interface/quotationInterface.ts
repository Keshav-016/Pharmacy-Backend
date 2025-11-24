import { Types } from "mongoose";
import { PharmacistInterface } from "./pharmacistInterface";
import { OrderInterface } from "./orderInterface";
import { MedicineInterface } from "./medicineInterface";

export interface QuotationInterface {
  _id: Types.ObjectId;
  pharmacist: PharmacistInterface;
  order: OrderInterface;
  medicines: {
    medicineId: MedicineInterface;
    quantity: number;
    isAvailable: boolean;
  }[];
  notes: string;
  discount: number;
  deliveryDate: Date;
  deliverySlot: number;
  price: number;
  status: string;
}

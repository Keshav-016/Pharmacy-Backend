import { Types } from "mongoose";

export interface MedicineInterface {
  _id: Types.ObjectId;
  images: string[];
  name: string;
  price: number;
  isDiscounted: boolean;
  manufacturerName: string;
  type: string;
  packSizeLabel: string;
  compositions: string[];
}
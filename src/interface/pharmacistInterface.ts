import { Types } from "mongoose";

export interface PharmacistInterface {
  _id: Types.ObjectId;
  name: string;
  image: string;
  email: string;
  password: string;
  pharmacyId: Types.ObjectId;
  isBlocked: boolean;
}
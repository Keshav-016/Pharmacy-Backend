import { Types } from "mongoose";
import { PharmacistInterface } from "./pharmacistInterface";
import { LocationInterface } from "./addressInterface";
import { FullAddressInterface } from "./addressInterface";

export interface PharmaInterface {
  _id: Types.ObjectId;
  pharmacist: PharmacistInterface;
  name: string;
  registration_no: string;
  phone: string;
  address: FullAddressInterface;
  location: LocationInterface;
  certificates: string;
  rating: number;
  isApproved: boolean;
}

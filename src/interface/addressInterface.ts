import { Types } from "mongoose";

export interface AddressInterface {
  building: string;
  area: string;
  city: string;
  state: string;
  pincode: number;
  country: string;
}

export interface LocationInterface {
  type: string;
  coordinates: number[];
}

export interface FullAddressInterface {
  _id?: Types.ObjectId;
  address: AddressInterface;
  location: LocationInterface;
  receiverName?: string;
  phone?: string;
  type?: string;
}

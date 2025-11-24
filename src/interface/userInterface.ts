import mongoose from "mongoose";
import { RoleEnum } from "../enum/roleEnum";
import { PharmaInterface } from "./pharmaInterface";

export interface UserInterface {
  _id?: mongoose.Types.ObjectId;
  role: RoleEnum;
  name?: string;
  email: string;
  password?: string;
  phone?: string;
  image?: string;
  addresses?: mongoose.Schema.Types.ObjectId[];
  pharmacy?: PharmaInterface;
  isBlocked?: boolean;
}

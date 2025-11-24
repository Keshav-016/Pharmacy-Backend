import { Types } from "mongoose";
import { UserInterface } from "./userInterface";
import { MedicineInterface } from "./medicineInterface";
import { FullAddressInterface } from "./addressInterface";
import { QuotationInterface } from "./quotationInterface";

interface OrderMedicineInterface {
	medicineId: MedicineInterface[];
	quantity: number;
}

export interface OrderInterface {
	_id: Types.ObjectId;
	customer: UserInterface;
	medicines: OrderMedicineInterface[];
	prescriptions?: string[];
	status?: string;
	address?: FullAddressInterface;
	pharmacist?: UserInterface;
	quotation?: QuotationInterface;
}
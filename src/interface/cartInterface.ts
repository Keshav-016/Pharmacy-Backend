import { MedicineInterface } from "./medicineInterface";
interface CartItems {
  medicineId: MedicineInterface;
  quantity: number;
}
export interface CartInterface {
  customerId: string;
  cartItems: CartItems[];
}

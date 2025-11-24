import { object, string, number } from "yup";

export const cartSchema = object({
	quantity: number().positive().required(),
	medicineId: string().required()
});
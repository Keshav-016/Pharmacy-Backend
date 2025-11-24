import { object, string, number, array, mixed } from "yup";
import { AddressType } from "../enum/addressType";

export const addressValidator = object({
	building: string().required(),
	area: string().required(),
	pincode: number().required(),
	city: string().required(),
	state: string().required(),
	country: string().required(),
	latitude: number().required(),
	longitude: number().required(),
	receiverName: string(),
	phone: string().length(10),
	type: mixed<AddressType>().oneOf(Object.values(AddressType))
});

export const formatedAddressValidator = object({
	phone: string().length(10),
	receiverName: string().required(),
	type: mixed<AddressType>().oneOf(Object.values(AddressType)),
	location: object({ coordinates: array().of(number()).length(2), type: string() }),
	address: object({
		building: string().required(),
		area: string().required(),
		pincode: number().required(),
		city: string().required(),
		state: string().required(),
		country: string().required()
	})
})
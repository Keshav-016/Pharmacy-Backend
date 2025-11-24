import { array, number, object, string } from "yup";

const medicineSchemaValidator = object({
  name: string().required("Name is required").trim(),
  price: number().required("Price is required"),
  manufacturerName: string().required("Manufacuter name is required").trim(),
  packSizeLabel: string().required("size label is required").trim(),
  compositions: array()
    .of(string())
    .min(1, "Atleast one composition is required")
    .required("Short composition is required"),
});

export default medicineSchemaValidator;

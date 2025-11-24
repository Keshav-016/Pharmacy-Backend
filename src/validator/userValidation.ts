import { object, string, array, mixed, boolean } from "yup";
import { addressValidator } from "./addressValidation";
import { RoleEnum } from "../enum/roleEnum";
const phoneRegExp = /^(\+91[\-\s]?)?[0]?(91)?[789]\d{9}$/;
const emailRegex = /[A-Za-z0-9\._%+\-]+@[A-Za-z0-9\.\-]+\.[A-Za-z]{2,}/;

export const emailSchema = object({
  email: string()
    .matches(emailRegex, "Email Id is not valid")
    .required("Email Required"),
  otp: string().length(4),
});

export const passwordSchema = object({
  password: string().min(6),
});

export const userSchema = object({
  name: string(),
  email: string()
    .matches(emailRegex, "Email Id is not valid")
    .required("Email Required"),
  password: string().min(6).required(),
  phone: string().matches(phoneRegExp, "Phone number is not valid"),
  role: mixed<RoleEnum>().oneOf(Object.values(RoleEnum)),
});

export const pharmacistSchema = userSchema.concat(
  object({
    isBlocked: boolean(),
    registration_no: string().length(16),
    pharmacyName: string().required("Pharmacy Name Required"),
  })
);

export const pharmacistRegisterSchema =
  pharmacistSchema.concat(addressValidator);

export const updateUserSchema = object({
  name: string(),
  email: string().matches(emailRegex, "Email Id is not valid"),
  phone: string().matches(phoneRegExp, "Phone number is not valid"),
  isBlocked: boolean(),
});

export const fileCheckSchema = array()
  .min(1, "At least one image is required")
  .of(
    mixed()
      .test("fileType", "Unsupported file format", (value) => {
        if (!value || typeof value !== "object" || !("mimetype" in value)) {
          return false;
        }
        return ["image/jpeg", "image/png", "image/gif"].includes(
          (value as { mimetype: string }).mimetype
        );
      })
      .test(
        "fileSize",
        "Only documents up to 2MB are permitted.",
        (file: any) => {
          if (file?.size <= 2_000_000) {
            return true;
          }
          return false;
        }
      )
  )
  .required("Images are required");

export const profilePictureSchema = mixed()
  .test("fileType", "Unsupported file format", (value) => {
    if (!value || typeof value !== "object" || !("mimetype" in value)) {
      return false;
    }
    return ["image/jpeg", "image/png", "image/gif"].includes(
      (value as { mimetype: string }).mimetype
    );
  })
  .test("fileSize", "Only documents up to 2MB are permitted.", (file: any) => {
    if (file?.size <= 2_000_000) {
      return true;
    }
    return false;
  })
  .required("Image is required");

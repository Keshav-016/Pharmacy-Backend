import { userController } from "../controllers/userController";
import { certificateUpload, profileImageUpload } from "../middleware/upload";
import validateToken from "../middleware/authentication";
import roleVerification from "../middleware/roleVerification";
import { RoleEnum } from "../enum/roleEnum";
import { Router } from "express";
import requestValidation from "../middleware/requestValidator";

import {
  pharmacistRegisterSchema,
  userSchema,
  emailSchema,
  passwordSchema,
  updateUserSchema,
} from "../validator/userValidation";

const userRouter = Router();
userRouter.get(
  "/get-all-customers",
  validateToken,
  roleVerification([RoleEnum.ADMIN]),
  userController.getAllCustomers
);

userRouter.get(
  "/get-customer",
  validateToken,
  roleVerification([RoleEnum.CUSTOMER]),
  userController.getUser
);
userRouter.get(
  "/get-pharmacist",
  validateToken,
  roleVerification([RoleEnum.PHARMACIST]),
  userController.getUser
);
userRouter.get(
  "/get-admin",
  validateToken,
  roleVerification([RoleEnum.ADMIN]),
  userController.getUser
);

userRouter.post("/send-otp", userController.sendOtp);

userRouter.post("/verify-otp", userController.verifyOtp);

userRouter.post(
  "/register-pharmacist",
  certificateUpload,
  requestValidation(pharmacistRegisterSchema),
  userController.registerPharmacist
);

userRouter.post(
  "/register-admin",
  requestValidation(userSchema),
  userController.registerAdmin
);

userRouter.post(
  "/login-user",
  requestValidation(userSchema),
  userController.loginUser
);

userRouter.post(
  "/pharmacist-forgot-password-link",
  requestValidation(emailSchema),
  userController.pharmacistForgetPasswordSendLink
);

userRouter.put(
  "/pharmacist-forgot-password",
  requestValidation(passwordSchema),
  userController.pharmacistForgotPassword
);

userRouter.put(
  "/update",
  validateToken,
  roleVerification([RoleEnum.ADMIN, RoleEnum.CUSTOMER, RoleEnum.PHARMACIST]),
  profileImageUpload,
  requestValidation(updateUserSchema),
  userController.updateUser
);

userRouter.put(
  "/update-user-password",
  validateToken,
  roleVerification([RoleEnum.ADMIN, RoleEnum.PHARMACIST]),
  requestValidation(passwordSchema),
  userController.updateUserPassword
);

userRouter.delete(
  "/delete-customer",
  validateToken,
  roleVerification([RoleEnum.ADMIN, RoleEnum.CUSTOMER]),
  userController.deleteCustomer
);

userRouter.post(
  "/refresh-token",
  userController.generateNewToken
);

userRouter.use(userController.wrongUrl);
export default userRouter;

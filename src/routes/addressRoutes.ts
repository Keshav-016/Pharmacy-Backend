import { Router } from "express";
import { addressController } from "../controllers/addressController";
import validateToken from "../middleware/authentication";
import roleVerification from "../middleware/roleVerification";
import requestValidation from "../middleware/requestValidator";
import { RoleEnum } from "../enum/roleEnum";
import { formatedAddressValidator } from "../validator/addressValidation";

const router = Router();
router.use(validateToken);

router.post(
  "/add-update-address",
  roleVerification([RoleEnum.CUSTOMER, RoleEnum.PHARMACIST, RoleEnum.ADMIN]),
  requestValidation(formatedAddressValidator),
  addressController.addUpdateAddress
);

router.get(
  "/get-address",
  roleVerification([RoleEnum.CUSTOMER, RoleEnum.PHARMACIST, RoleEnum.ADMIN]),
  addressController.getAddresses
);

router.get(
  "/get-single-address",
  roleVerification([RoleEnum.CUSTOMER, RoleEnum.ADMIN]),
  addressController.getAddressById
);

router.delete(
  "/delete-address",
  roleVerification([RoleEnum.CUSTOMER]),
  addressController.deleteCustomerAddress
);

router.use(addressController.wrongUrl);

export default router;

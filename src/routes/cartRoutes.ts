import { cartController } from "../controllers/cartController";
import { Router } from "express";
import validateToken from "../middleware/authentication";
import roleVerification from "../middleware/roleVerification";
import { RoleEnum } from "../enum/roleEnum";
import requestValidation from "../middleware/requestValidator";
import { cartSchema } from "../validator/cartValidation";

const router = Router();
router.use(validateToken);
router.put(
  "/update-cart",
  roleVerification([RoleEnum.CUSTOMER]),
  requestValidation(cartSchema),
  cartController.updateCart
);

router.put(
  "/reorder-item",
  roleVerification([RoleEnum.CUSTOMER]),
  cartController.reOrderMedicines
);

router.get(
  "/get-cart-data",
  roleVerification([RoleEnum.CUSTOMER]),
  cartController.getCartData
);

router.put(
  "/add-cart-data",
  roleVerification([RoleEnum.CUSTOMER]),
  cartController.addCartData
);

router.use(cartController.wrongUrl);

export default router;

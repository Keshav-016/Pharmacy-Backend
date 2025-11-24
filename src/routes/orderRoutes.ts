import { Router } from "express";
import orderControllers from "../controllers/orderControllers";
import validateToken from "../middleware/authentication";
import roleVerification from "../middleware/roleVerification";
import { RoleEnum } from "../enum/roleEnum";
import { prescriptionUpload } from "../middleware/upload";

const orderRouter = Router();
orderRouter.use(validateToken);
orderRouter.post(
  "/make-order",
  roleVerification([RoleEnum.CUSTOMER]),
  prescriptionUpload,
  orderControllers.placeOrderByCustomer
);

orderRouter.get(
  "/get-order",
  roleVerification([RoleEnum.CUSTOMER, RoleEnum.PHARMACIST, RoleEnum.ADMIN]),
  orderControllers.getOrderDetails
);

orderRouter.get(
  "/user-get-all",
  roleVerification([RoleEnum.CUSTOMER]),
  orderControllers.getOrdersByCustomer
);

orderRouter.get(
  "/get-all",
  roleVerification([RoleEnum.ADMIN]),
  orderControllers.getAllOrdersByAdmin
);

orderRouter.get(
  "/pharmacist-get-all",
  roleVerification([RoleEnum.PHARMACIST]),
  orderControllers.getOrdersByPharmacist
);

orderRouter.get(
  "/get-order-pharmacist",
  roleVerification([RoleEnum.PHARMACIST]),
  orderControllers.getOneQuotationedOrderByPharmacist
);

orderRouter.get(
  "/get-order-user",
  roleVerification([RoleEnum.CUSTOMER, RoleEnum.ADMIN]),
  orderControllers.getOrderDetails
);

orderRouter.get(
  "/get-orders-user",
  roleVerification([RoleEnum.CUSTOMER]),
  orderControllers.getOrdersByCustomer
);

orderRouter.post(
  "/add-order",
  roleVerification([RoleEnum.CUSTOMER]),
  orderControllers.finalOrderToPlaceByCustomer
);

orderRouter.delete(
  "/decline-order",
  roleVerification([RoleEnum.PHARMACIST]),
  orderControllers.declineOrderByPharmacist
);

orderRouter.get(
  "/get-orders-pharmacist",
  roleVerification([RoleEnum.PHARMACIST]),
  orderControllers.getAllQuotationedOrdersByPharmacist
);

orderRouter.put(
  "/update-delivery-status",
  roleVerification([RoleEnum.PHARMACIST]),
  orderControllers.markOrderAsDelivered
);

export default orderRouter;

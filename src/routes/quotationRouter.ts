import { Router } from "express";
import quotationControllers from "../controllers/quotationController";
import validateToken from "../middleware/authentication";
import roleVerification from "../middleware/roleVerification";
import { RoleEnum } from "../enum/roleEnum";
const quotationRouter = Router();

quotationRouter.use(validateToken);
quotationRouter.post(
  "/offer",
  roleVerification([RoleEnum.PHARMACIST]),
  quotationControllers.offerByPharmacist
);

quotationRouter.get(
  "/get-offers",
  roleVerification([RoleEnum.CUSTOMER, RoleEnum.ADMIN]),
  quotationControllers.getOffers
);

quotationRouter.get(
  "/get-offers-pharmacist",
  roleVerification([RoleEnum.PHARMACIST]),
  quotationControllers.getOffersPharmacist
);

quotationRouter.put(
  "/user-decline",
  roleVerification([RoleEnum.CUSTOMER]),
  quotationControllers.userDecline
);

quotationRouter.use(quotationControllers.wrongUrl);

export default quotationRouter;

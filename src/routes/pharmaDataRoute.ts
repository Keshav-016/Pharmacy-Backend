import { Router } from "express";
import pharmaDataControllers from "../controllers/pharmaDataController";
import validateToken from "../middleware/authentication";
import roleVerification from "../middleware/roleVerification";
import { RoleEnum } from "../enum/roleEnum";

const pharmaDataRouter = Router();
pharmaDataRouter.use(validateToken);

pharmaDataRouter.get(
  "/getAll",
  roleVerification([RoleEnum.ADMIN]),
  pharmaDataControllers.getAllDetails
);

pharmaDataRouter.put(
  "/approve",
  roleVerification([RoleEnum.ADMIN]),
  pharmaDataControllers.approvePharmacy
);

pharmaDataRouter.put(
  "/reject",
  roleVerification([RoleEnum.ADMIN]),
  pharmaDataControllers.rejectPharmacy
);

pharmaDataRouter.put(
  "/updateRating",
  pharmaDataControllers.updatePharmacyrating
);

export default pharmaDataRouter;

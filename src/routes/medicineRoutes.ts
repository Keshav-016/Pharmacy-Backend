import medicineControllers from "../controllers/medicineController";
import { Router } from "express";
import validateToken from "../middleware/authentication";
import roleVerification from "../middleware/roleVerification";
import { RoleEnum } from "../enum/roleEnum";
import { medicineImageUpload } from "../middleware/upload";
import requestValidation from "../middleware/requestValidator";
import medicineSchemaValidator from "../validator/medicineSchemaValidator";

const medicineRouter = Router();
medicineRouter.post(
  "/add-medicine",
  validateToken,
  roleVerification([RoleEnum.ADMIN]),
  medicineImageUpload,
  medicineControllers.addMedicine
);

medicineRouter.get("/get-all", medicineControllers.getAllMedicines);

medicineRouter.get("/get-medicine", medicineControllers.getMedicine);

medicineRouter.put(
  "/update-medicine",
  validateToken,
  roleVerification([RoleEnum.ADMIN]),
  requestValidation(medicineSchemaValidator),
  medicineControllers.updateMedicine
);
medicineRouter.delete(
  "/delete-medicine",
  validateToken,
  roleVerification([RoleEnum.ADMIN]),
  medicineControllers.deleteMedicine
);

medicineRouter.use(medicineControllers.wrongUrl);

export default medicineRouter;

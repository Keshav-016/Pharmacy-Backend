import { Router } from "express";
import paymentControllers from "../controllers/paymentController";

const paymentRouter = Router();

paymentRouter.post("/orders", paymentControllers.getOrderId);

paymentRouter.post("/payment-callback", paymentControllers.paymentCallBack);

paymentRouter.get("/cancel", paymentControllers.cancel);

paymentRouter.use(paymentControllers.wrongUrl);

export default paymentRouter;

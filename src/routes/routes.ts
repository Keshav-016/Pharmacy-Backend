import { Router } from 'express';

import pharmaDataRouter from './pharmaDataRoute';
import quotationRouter from './quotationRouter';
import addressRoutes from './addressRoutes';
import medicineRoutes from './medicineRoutes';
import cartRoutes from './cartRoutes';
import paymentRoutes from './paymentRoutes';
import userRouter from './userRoutes';
import orderRouter from './orderRoutes';

const routes = Router();

routes.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});
routes.use('/user', userRouter);
routes.use('/order', orderRouter);
routes.use('/pharma-data', pharmaDataRouter);
routes.use('/quotation', quotationRouter);
routes.use('/user-address', addressRoutes);
routes.use('/medicines', medicineRoutes);
routes.use('/cart', cartRoutes);
routes.use('/payment', paymentRoutes);

export default routes;

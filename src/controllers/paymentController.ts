import Razorpay from 'razorpay';
import crypto from 'crypto';
import { StatusCodes } from 'http-status-codes';
import CustomError from '../services/ErrorHandler';
import { CustomRequest } from '../interface/requestInterface';
import { RequestHandler } from 'express';
import config from '../config/config';

class PaymentControllers {
  paymentCallBack: RequestHandler = (req: CustomRequest, res, next) => {
    try {
      const { razorpay_signature, razorpay_order_id, razorpay_payment_id } = req.body;
      const string = `${razorpay_order_id}|${razorpay_payment_id}`;
      const generated_signature = crypto
        .createHmac('sha256', config.RAZORPAY_KEY_SECRET!)
        .update(string)
        .digest('hex');
      if (generated_signature === razorpay_signature) {
        return res
          .status(StatusCodes.OK)
          .redirect(
            `${config.FRONTEND_URL}/payment-success?id=${req.query.id}&total=${req.query.total}&paymentId=${razorpay_payment_id}`
          );
      }
    } catch (error: any) {
      next(error);
    }
  };

  cancel: RequestHandler = (req: CustomRequest, res, next) => {
    try {
      return res
        .status(StatusCodes.OK)
        .redirect(
          `${config.FRONTEND_URL}/payment-failed?id=${req.query.id}&total=${req.query.total}`
        );
    } catch (error: any) {
      next(error);
    }
  };

  getOrderId: RequestHandler = (req: CustomRequest, res, next) => {
    try {
      var instance = new Razorpay({
        key_id: config.RAZORPAY_KEY_ID!,
        key_secret: config.RAZORPAY_KEY_SECRET,
      });
      const option = {
        amount: req.body.amount * 100,
        currency: 'INR',
        receipt: 'TXN' + Date.now(),
        partial_payment: false,
        notes: {
          key1: req.body.name,
          key2: req.body.email,
          Key3: req.body.number,
          Key4: req.body.address,
          Key5: req.body.product,
          Key6: req.body.profile_name,
        },
      };
      instance.orders.create(option, function (error, order) {
        if (order) {
          res.status(StatusCodes.OK).json({
            data: order.id,
            message: null,
          });
        } else {
          throw new CustomError(
            StatusCodes.INTERNAL_SERVER_ERROR,
            error?.error.description as string
          );
        }
      });
    } catch (error) {
      next(error);
    }
  };
  public wrongUrl: RequestHandler = (_req: CustomRequest, res, _next) => {
    res.status(StatusCodes.BAD_REQUEST).json({
      data: null,
      message: 'Wrong url',
      success: false,
    });
  };
}

const paymentControllers = new PaymentControllers();
export default paymentControllers;

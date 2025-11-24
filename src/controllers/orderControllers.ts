import { RequestHandler } from 'express';
import { CustomRequest } from '../interface/requestInterface';
import orderModel from '../models/orderModel';
import QuotationModel from '../models/quotationModel';
import CartModel from '../models/cartModel';
import CustomError from '../services/ErrorHandler';
import { StatusCodes } from 'http-status-codes';
import { OrderStatus } from '../enum/orderStatus';
import { sendEmail } from '../services/nodeMailer';
import createInvoice from '../emailTemplates/invoice';
import puppeteer from 'puppeteer';
import UserModel from '../models/userModel';
import { QuotationStatusEnum } from '../enum/quotationStatusEnum';
import { Types, startSession } from 'mongoose';

interface DateQueryInterface {
  pharmacist: Types.ObjectId | undefined;
  status?: string | object;
  deliveryDate?: { $gte: Date; $lte: Date };
}

interface orderFilterInterface {
  customer: Types.ObjectId | undefined;
  createdAt: { $gte: Date; $lte: Date };
  status?: string | undefined;
}
class OrderControllers {
  //post new order by customer
  placeOrderByCustomer: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const customerId = req.user?._id;
      const files = req.files as Express.Multer.File[];
      const prescriptions = files?.length
        ? files.map((item) => `prescription/${item.filename}`)
        : [];
      const includeCart = Number(req.body.includeCart);
      const cartData = includeCart ? await CartModel.findOne({ customerId }) : null;
      if (!cartData?.cartItems?.length && !prescriptions.length) {
        throw new CustomError(
          StatusCodes.BAD_REQUEST,
          'No items in the cart or prescription not found!'
        );
      }

      const newOrder = await orderModel.create({
        customer: customerId,
        medicines: includeCart ? cartData?.cartItems : [],
        prescriptions,
        address: req.body.addressId,
      });
      if (includeCart) {
        await CartModel.findOneAndUpdate({ customerId }, { cartItems: [] }, { new: true });
      }

      return res
        .status(StatusCodes.ACCEPTED)
        .send({ message: 'Order placed successfully', data: newOrder, success: true });
    } catch (error) {
      console.log(error);
      next(error);
    }
  };

  //get details of single order
  getOrderDetails: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const orderId = req.query?.orderId;
      const data = await orderModel
        .findById(orderId)
        .populate({ path: 'medicines.medicineId' })
        .populate({ path: 'address' })
        .populate({
          path: 'quotation',
          populate: [
            { path: 'medicines.medicineId' },
            { path: 'pharmacist', populate: { path: 'pharmacy' } },
          ],
        });
      if (!data) {
        throw new CustomError(StatusCodes.NOT_FOUND, 'Order Not Found!');
      }
      return res.status(StatusCodes.ACCEPTED).send({ message: 'Success', data, success: true });
    } catch (error) {
      next(error);
    }
  };

  //get all orders by a particular customer
  getOrdersByCustomer: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const userId = req.user?._id;
      const startDate = new Date(Number(req.query?.year), 0, 2);
      startDate.setUTCHours(0, 0, 0, 0);
      const endDate =
        new Date() > new Date(Number(req.query?.year), 11, 31)
          ? new Date(Number(req.query?.year), 11, 31)
          : new Date();
      const orderFilter: orderFilterInterface = {
        customer: userId,
        createdAt: { $gte: startDate, $lte: endDate },
      };
      if (req.query.status) {
        orderFilter.status = req.query!.status as string;
      }
      const data = await orderModel
        .find(orderFilter)
        .populate({ path: 'medicines.medicineId' })
        .populate({
          path: 'quotation',
          populate: { path: 'medicines.medicineId' },
        });

      return res
        .status(StatusCodes.ACCEPTED)
        .send({ message: 'Success', data: data.reverse(), success: true });
    } catch (error) {
      next(error);
    }
  };

  //get all orders by all customers for Admin
  getAllOrdersByAdmin: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const total = await orderModel.countDocuments();
      const data = await orderModel
        .find()
        .populate({ path: 'medicines.medicineId' })
        .populate({ path: 'customer' })
        .populate({ path: 'address' })
        .sort({ createdAt: -1 })
        .skip(Number(req.query.page) * 10)
        .limit(10);
      return res
        .status(StatusCodes.ACCEPTED)
        .send({ message: 'Success', data: { ordersData: data, total: total }, success: true });
    } catch (error) {
      next(error);
    }
  };

  //get all orders placed by all customer in range 10 km for Pharmacist
  getOrdersByPharmacist: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const id = req.user?._id;
      const pharmacistDetails = await UserModel.findById(id).populate({
        path: 'pharmacy',
        populate: { path: 'address' },
      });
      const coordinates = pharmacistDetails?.pharmacy?.address?.location.coordinates;
      let data = await orderModel
        .find({
          status: 'pending',
        })
        .populate({
          path: 'address',
          match: {
            location: {
              $near: {
                $geometry: { type: 'Point', coordinates },
                $minDistance: 0,
                $maxDistance: 10000,
              },
            },
          },
        })
        .populate({ path: 'medicines.medicineId' })
        .populate({ path: 'customer' });

      data = data.filter((item) => item.address);
      const quotationOrderIds = await QuotationModel.distinct('order', {
        pharmacist: id,
      });
      const myIds = quotationOrderIds.map((item: any) => item.toString());
      const response = data.filter((order) => !myIds.includes(order._id.toString()));
      return res
        .status(StatusCodes.ACCEPTED)
        .send({ message: 'Success', data: response, success: true });
    } catch (error) {
      next(error);
    }
  };

  //get quotation status of an order for Pharmacist
  getOneQuotationedOrderByPharmacist: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const pharmacistId = req.user?._id;
      const orderId = req.query.orderId as string;
      if (!orderId) {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'please enter orderId in query');
      }
      const response = await orderModel.findOne({ _id: orderId }).populate({
        path: 'quotation',
        match: { pharmacist: pharmacistId },
        populate: { path: 'medicines.medicines' },
      });

      return res
        .status(StatusCodes.ACCEPTED)
        .send({ message: 'Success', data: response, success: true });
    } catch (error) {
      next(error);
    }
  };

  //all orders after quotation approval-- All Page of Pharmacist Figma
  getAllQuotationedOrdersByPharmacist: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const { startDate, endDate, status } = req.query;
      const dateQuery: DateQueryInterface = { pharmacist: req.user?._id };
      if (startDate && endDate && startDate !== 'all' && endDate !== 'all') {
        dateQuery.deliveryDate = {
          $gte: new Date(req.query.startDate + 'T00:00:00.000Z'),
          $lte: new Date(req.query.endDate + 'T23:59:59.999Z'),
        };
      }
      dateQuery.status =
        status === 'All'
          ? { $in: [QuotationStatusEnum.DELIVERED, QuotationStatusEnum.CONFIRMED] }
          : status === 'Delivered'
            ? QuotationStatusEnum.DELIVERED
            : QuotationStatusEnum.CONFIRMED;

      const response = await QuotationModel.find(dateQuery)
        .populate({ path: 'pharmacist' })
        .populate({
          path: 'order',
          populate: [{ path: 'address' }, { path: 'customer' }],
        })
        .populate({ path: 'medicines.medicineId' })
        .sort({ updatedAt: -1 });
      return res.status(StatusCodes.ACCEPTED).send({
        message: 'Success',
        data: { count: response.length, response, success: true },
      });
    } catch (error) {
      next(error);
    }
  };

  //Order placed after accepting the quotation-- BY Customer
  finalOrderToPlaceByCustomer: RequestHandler = async (req: CustomRequest, res, next) => {
    const session = await startSession();
    session.startTransaction();
    let browser;

    try {
      const quotationId = req.body.quotationId;
      const customerId = req.user?._id;

      // Input validation
      if (!quotationId) {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'Quotation ID is required');
      }

      // First check if quotation exists and belongs to the customer
      const existingQuotation = await QuotationModel.findById(quotationId).populate({
        path: 'order',
        populate: [{ path: 'customer' }],
      });

      if (!existingQuotation) {
        throw new CustomError(StatusCodes.NOT_FOUND, 'Quotation not found');
      }

      // Authorization check - verify customer owns this quotation
      if (existingQuotation.order?.customer?._id?.toString() !== customerId?.toString()) {
        throw new CustomError(StatusCodes.FORBIDDEN, 'Unauthorized to confirm this quotation');
      }

      // Check if quotation is already confirmed
      if (existingQuotation.status === OrderStatus.CONFIRMED) {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'Quotation already confirmed');
      }

      // Update quotation and order within transaction
      const quotation = await QuotationModel.findOneAndUpdate(
        { _id: quotationId },
        { status: OrderStatus.CONFIRMED },
        { returnOriginal: false, session }
      )
        .populate({ path: 'pharmacist' })
        .populate({
          path: 'order',
          populate: [{ path: 'customer' }, { path: 'address' }],
        })
        .populate({ path: 'medicines.medicineId' });

      await orderModel.findByIdAndUpdate(
        quotation?.order,
        { quotation: quotationId, status: 'confirmed' },
        { returnOriginal: false, session }
      );

      // Commit transaction before PDF generation
      await session.commitTransaction();

      // Generate PDF invoice
      browser = await puppeteer.launch({
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox'],
      });
      const page = await browser.newPage();
      const invoiceHtml = createInvoice({
        medicine: quotation?.medicines!,
        user: quotation?.order?.customer!,
        order: quotation?.order!,
        price: quotation?.price!,
        discount: quotation?.discount!,
      });
      await page.setContent(invoiceHtml);
      const height = await page.evaluate(() => document.documentElement.offsetHeight);
      const pdfBuffer = await page.pdf({ height: height + 'px' });

      // Send emails (don't fail order if email fails)
      try {
        await Promise.all([
          sendEmail({
            email: quotation?.order.customer?.email!,
            subject: `Your Invoice for Order No.${quotation?.order._id}`,
            template: 'sendInvoice',
            context: {
              name: quotation?.order.customer?.name,
              orderId: quotation?.order._id,
              price: 100 + quotation!.price,
            },
            attachments: [
              {
                filename: `invoice-${quotation?.order?._id}.pdf`,
                content: pdfBuffer,
              },
            ],
          }),
          sendEmail({
            email: quotation?.pharmacist?.email!,
            subject: 'Order Confirmation - Acceptance of Your Offer',
            template: 'pharmacistOrderAccept',
            context: {
              name: quotation?.pharmacist?.name!,
              user: quotation?.order.customer.name,
              orderId: quotation?.order._id,
              price: quotation?.price,
            },
          }),
        ]);
      } catch (emailError) {
        console.error('Email sending failed:', emailError);
      }

      return res
        .status(StatusCodes.OK)
        .send({ message: 'Order Placed', data: quotation, success: true });
    } catch (error) {
      // Rollback transaction if it's still active
      if (session.inTransaction()) {
        await session.abortTransaction();
      }
      next(error);
    } finally {
      // Cleanup resources
      if (browser) {
        await browser.close();
      }
      session.endSession();
    }
  };

  markOrderAsDelivered: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const orderId = req.query.id as string;
      if (!orderId) {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'please enter orderId in query');
      }
      const response = await orderModel.findByIdAndUpdate(orderId, {
        status: OrderStatus.DELIVERED,
      });
      await QuotationModel.deleteMany({
        order: orderId,
        status: {
          $in: [QuotationStatusEnum.PENDING, QuotationStatusEnum.DECLINED],
        },
      });
      await QuotationModel.findOneAndUpdate(
        {
          order: orderId,
          status: 'confirmed',
        },
        {
          status: 'delivered',
        }
      );
      return res
        .status(StatusCodes.OK)
        .send({ message: 'Order delivered', data: response, success: true });
    } catch (error) {
      next(error);
    }
  };

  declineOrderByPharmacist: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const pharmacistId = req.user?._id;
      const orderId = req.query.orderId;
      await orderModel.findByIdAndUpdate(orderId, {
        $unset: { quotation: 1 },
        status: OrderStatus.PENDING,
      });
      await QuotationModel.findOneAndUpdate(
        { pharmacist: pharmacistId, order: orderId },
        { status: QuotationStatusEnum.DECLINED }
      );
      return res.status(StatusCodes.OK).send({ message: 'Success', data: null, success: true });
    } catch (error) {
      next(error);
    }
  };
}

const orderControllers = new OrderControllers();
export default orderControllers;

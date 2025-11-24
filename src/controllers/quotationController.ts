import { StatusCodes } from "http-status-codes";
import Quotation from "../models/quotationModel";
import CustomError from "../services/ErrorHandler";
import { RequestHandler } from "express";
import { CustomRequest } from "../interface/requestInterface";
import orderModel from "../models/orderModel";

class QuotationControllers {
  offerByPharmacist: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const pharmacist = req.user?._id;
      const quotation = await Quotation.findOne({
        pharmacist: pharmacist,
        order: req.body.orderId,
      });
      if (!!quotation) {
        throw new CustomError(StatusCodes.BAD_REQUEST, "Offer already made");
      }
      const newOffer = await Quotation.create({
        pharmacist,
        order: req.body.orderId,
        ...req.body,
      });
      const response = await newOffer.save();
      return res.status(StatusCodes.ACCEPTED).json({
        message: "Quotation submitted successfully",
        data: response,
        success: true
      });
    } catch (error) {
      next(error);
    }
  };

  // all quotations are given by a Pharmacist
  getOffersPharmacist: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const pharmacist = req.user?._id;
      const response = await Quotation.find({ pharmacist }).populate({
        path: "medicines.medicineId",
      });
      return res.status(StatusCodes.ACCEPTED).json({
        message: "success",
        data: response,
        success: true
      });
    } catch (error) {
      next(error);
    }
  };

  //available quotations on an order
  getOffers: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const order = req.query.orderId as string;
      const response = await Quotation.find({ order })
        .populate({ path: "medicines.medicineId" })
        .populate({ path: "pharmacist", populate: { path: "pharmacy" } })
        .populate({ path: "order" });
      return res.status(StatusCodes.ACCEPTED).json({
        message: "success",
        data: response,
        success: true
      });
    } catch (error) {
      next(error);
    }
  };

  // quotation declined by customer
  userDecline: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const quotationId = req.query.quotationId;
      await Quotation.findByIdAndUpdate(quotationId, {
        status: "declined",
      });
      return res.status(StatusCodes.ACCEPTED).json({
        message: "success",
        data: null,
        success: true
      });
    } catch (error) {
      next(error);
    }
  };

  public wrongUrl: RequestHandler = (req: CustomRequest, res, next) => {
    return res.status(StatusCodes.BAD_REQUEST).json({
      data: null,
      message: "Wrong url",
      success: false
    });
  };
}

const quotationControllers = new QuotationControllers();
export default quotationControllers;

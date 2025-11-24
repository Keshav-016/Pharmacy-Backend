import Address from "../models/addressModel";
import { StatusCodes } from "http-status-codes";
import { CustomRequest } from "../interface/requestInterface";
import { RequestHandler } from "express";
import UserModel from "../models/userModel";
import mongoose from "mongoose";

class AddressClass {
  public addUpdateAddress: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const addressId = req.query.id || new mongoose.Types.ObjectId();
      const addressData = await Address.findByIdAndUpdate(addressId, req.body, {
        returnOriginal: false,
        upsert: true,
      });
      !req.query.id &&
        (await UserModel.findByIdAndUpdate(req.user?._id, {
          $push: { addresses: addressId },
        }));
      return res
        .status(StatusCodes.ACCEPTED)
        .json({ message: "success", data: addressData, success: true });
    } catch (error) {
      next(error);
    }
  };

  public getAddresses: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const addressData = await UserModel.findById(req.user?._id).populate({
        path: "addresses",
      });
      return res
        .status(StatusCodes.ACCEPTED)
        .json({ message: "success", data: addressData?.addresses, success: true });
    } catch (error) {
      next(error);
    }
  };

  public getAddressById: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const addressData = await Address.findById(req.query.id);
      return res
        .status(StatusCodes.ACCEPTED)
        .json({ message: "success", data: addressData, success: true });
    } catch (error) {
      next(error);
    }
  };

  public deleteCustomerAddress: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const data = await Address.findByIdAndDelete(req.query.id);
      await UserModel.findByIdAndUpdate(req.user?._id, {
        $pull: { addresses: req.query.id },
      });
      return res
        .status(StatusCodes.ACCEPTED)
        .json({ message: "success", data, success: true });
    } catch (error) {
      next(error);
    }
  };

  public wrongUrl: RequestHandler = (_req: CustomRequest, res) => {
    return res.status(StatusCodes.BAD_REQUEST).json({
      data: null,
      message: "Wrong url",
      success: false
    });
  };
}
export const addressController = new AddressClass();

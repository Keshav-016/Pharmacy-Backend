import CartModel from "../models/cartModel";
import { StatusCodes } from "http-status-codes";
import { RequestHandler } from "express";
import { CustomRequest } from "../interface/requestInterface";
import CustomError from "../services/ErrorHandler";
import { cartSchema } from "../validator/cartValidation";
import mongoose from "mongoose";

class CartClass {
  public updateCart: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const { quantity, medicineId } = req.body;
      const cartData = await CartModel.findOne({ customerId: req.user?._id });
      const cartArray = cartData?.cartItems;
      if (cartData && cartArray) {
        const index = cartArray.findIndex(
          (item) => String(item.medicineId) === medicineId
        );
        if (index === -1) {
          cartArray.push({ medicineId, quantity });
        }
        else {
          quantity
            ? (cartArray[index].quantity = quantity)
            : cartArray.splice(index, 1);
        }
      }
      const updatedData = await CartModel.findOneAndUpdate(
        { customerId: req.user?._id },
        { $set: { cartItems: cartArray } },
        { returnOriginal: false }
      );
      return res.status(StatusCodes.ACCEPTED).json({
        message: "Cart Updated",
        data: updatedData,
        success: true
      });
    } catch (error) {
      next(error);
    }
  };

  public getCartData: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const cartData = await CartModel.findOne({
        customerId: req.user?._id,
      }).populate({ path: "cartItems.medicineId" });

      return res.status(StatusCodes.ACCEPTED).json({
        message: "Fetched",
        data: cartData,
        success: true
      });
    } catch (error) {
      next(error);
    }
  };

  public addCartData: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const localCart = req.body.cartArr;
      const dbCart = await CartModel.findOne({ customerId: req.user?._id });
      if (!dbCart) {
        throw new CustomError(StatusCodes.NOT_FOUND, "user does not exists");
      }
      const dbCartMap = new Map();
      dbCart?.cartItems.length &&
        dbCart?.cartItems.forEach((item) => {
          dbCartMap.set(String(item.medicineId), item);
        });
      localCart.forEach(
        (localItem: { medicineId: string; quantity: number }) => {
          const existingItem = dbCartMap.get(localItem.medicineId);
          if (
            existingItem &&
            localItem.medicineId === String(existingItem.medicineId)
          ) {
            dbCartMap.set(localItem.medicineId, {
              medicineId: new mongoose.Types.ObjectId(localItem.medicineId),
              quantity: existingItem.quantity + localItem.quantity,
            });
          }
          else {
            dbCartMap.set(localItem.medicineId, {
              medicineId: new mongoose.Types.ObjectId(localItem.medicineId),
              quantity: localItem.quantity,
            });
          }
        }
      );
      const newCartItems = [...dbCartMap.values()];
      const cartData = await CartModel.findOneAndUpdate(
        { customerId: req.user?._id },
        { cartItems: newCartItems },
        { returnOriginal: false }
      );
      const populatedMedicineData = await CartModel.findOne({
        _id: cartData?._id,
        customerId: cartData?.customerId,
      }).populate("cartItems.medicineId");
      return res.status(StatusCodes.ACCEPTED).json({
        message: "Items added into cart",
        data: populatedMedicineData,
        success: true
      });
    } catch (error) {
      next(error);
    }
  };

  public reOrderMedicines: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      if (!req.body.cartArr) {
        throw new CustomError(StatusCodes.BAD_REQUEST, "body missing");
      }
      const cartData = await CartModel.findOneAndUpdate(
        { customerId: req.user?._id },
        { cartItems: req.body.cartArr },
        { returnOriginal: false }
      );
      const populatedMedicineData = await CartModel.findOne({
        _id: cartData?._id,
        customerId: cartData?.customerId,
      }).populate("cartItems.medicineId");
      return res.status(StatusCodes.ACCEPTED).json({
        message: "Order Placed",
        data: populatedMedicineData,
        success: true
      });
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

export const cartController = new CartClass();

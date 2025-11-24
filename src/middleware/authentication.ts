import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import CustomError from "../services/ErrorHandler";
import { RequestHandler } from "express";
import { CustomRequest } from "../interface/requestInterface";
import UserModel from "../models/userModel";
import config from "../config/config";

const validateToken: RequestHandler = async (
  req: CustomRequest,
  _res,
  next
): Promise<void> => {
  try {
    const secretKey = config.ACCESS_SECRET_KEY!;
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer")) {
      const token = authHeader.split(" ")[1];
      let decodedData;
      jwt.verify(token, secretKey, (error, decoded) => {
        if (error)
          throw new CustomError(StatusCodes.UNAUTHORIZED, "Token expired!");
        decodedData = decoded;
      });
      const userData = await UserModel.findById(
        decodedData!.med__user__ssuid__
      );
      if (userData?.isBlocked) {
        throw new CustomError(StatusCodes.FORBIDDEN, "You are blocked");
      }
      req.user = userData!;
      next();
    } else {
      throw new CustomError(StatusCodes.FORBIDDEN, "Token is missing!!!");
    }
  } catch (error) {
    next(error);
  }
};

export default validateToken;

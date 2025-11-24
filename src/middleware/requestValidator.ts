import { NextFunction, Response } from "express";
import { CustomRequest } from "../interface/requestInterface";

const requestValidation = (validatorSchema: any) => {
  return async (req: CustomRequest, _res: Response, next: NextFunction) => {
    try {
      await validatorSchema.validate(req.body);
      console.log("Request Validation Successful");
      next();
    } catch (error) {
      next(error);
    }
  };
};
export default requestValidation;

import { NextFunction, Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import CustomError from "../services/ErrorHandler";
import { ValidationError } from "yup";

const errorHandlerMiddleware = (
  err: Error | CustomError,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  let statusCode = StatusCodes.INTERNAL_SERVER_ERROR;
  let message = "INTERNAL SERVER ERROR";
  if (err instanceof ValidationError) {
    statusCode = StatusCodes.BAD_REQUEST;
    message = err.errors[0];
  }
  else if (err instanceof CustomError) {
    statusCode = err.status;
    message = err.message;
  }
  return res.status(statusCode).json({ message, success: false });
};

export default errorHandlerMiddleware;

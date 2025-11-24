import { StatusCodes } from "http-status-codes";

class CustomError extends Error {
  status: number;
  message: string;
  constructor(status: number, message: string) {
    super(message);
    this.status = status ? status : StatusCodes.BAD_REQUEST;
    this.message = message ? message : "An error has Occurred";
  }
}
export default CustomError;

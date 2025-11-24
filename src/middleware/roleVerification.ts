import { Response, NextFunction } from "express";
import { CustomRequest } from "../interface/requestInterface";
import CustomError from "../services/ErrorHandler";
import { StatusCodes } from "http-status-codes";

const roleVerification = (roles: string[]) => {
	return (req: CustomRequest, res: Response, next: NextFunction) => {
		try {
			const userRole = req.user?.role ?? 'anonymous';
			if (!roles.includes(userRole)) {
				return res.status(StatusCodes.FORBIDDEN).json({ data: userRole, success: false });
			}
			else return next();
		} catch (error) {
			next(error);
		}
	}
}

export default roleVerification;

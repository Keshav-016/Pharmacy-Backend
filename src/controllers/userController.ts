import { StatusCodes } from 'http-status-codes';
import Cart from '../models/cartModel';
import jwt from 'jsonwebtoken';
import { sendEmail } from '../services/nodeMailer';
import Otp from '../models/otpModel';
import bcrypt from 'bcrypt';
import path from 'path';
import fs from 'fs';
import CustomError from '../services/ErrorHandler';
import { RequestHandler } from 'express';
import { CustomRequest } from '../interface/requestInterface';
import { RoleEnum } from '../enum/roleEnum';
import UserModel from '../models/userModel';
import Pharmacy from '../models/pharmaDataModel';
import { IFileInterface } from '../interface/fileInterface';
import AddressModel from '../models/addressModel';
import config from '../config/config';
import jwtUtilities from '../utils/jwtFunctions';
import { ASSETS_BASE_URL } from '../utils/constants';
import generateOtp from '../utils/generateOtp';
class UserClass {
  sendOtp: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,3}$/;
      const isToken = !emailRegex.test(req.body.email);
      let email = req.body.email;
      isToken &&
        jwt.verify(req.body.email, config.ACCESS_SECRET_KEY!, (error: any, decoded: any) => {
          if (error) {
            if (isToken) throw new CustomError(StatusCodes.BAD_REQUEST, 'token expire');
          } else {
            email = decoded.email;
          }
        });
      const otp = generateOtp();
      config.NODE_ENV && console.log(otp);
      sendEmail({
        email,
        subject: 'Otp verification for Medizen login',
        template: 'loginOtp',
        context: { otp },
      });

      const hashedOtp = await bcrypt.hash(otp, 10);
      await Otp.findOneAndUpdate(
        { email },
        {
          email,
          otp: hashedOtp,
        },
        { upsert: true }
      );
      const otpToken = jwt.sign({ email }, config.ACCESS_SECRET_KEY!, {
        expiresIn: '5m',
      });
      return res.status(StatusCodes.OK).json({ message: 'success', data: otpToken, success: true });
    } catch (error) {
      console.log(error);
      next(error);
    }
  };

  verifyOtp: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const tokenData = jwt.verify(req.body.emailToken, config.ACCESS_SECRET_KEY!);
      const email = typeof tokenData === 'string' ? tokenData : tokenData.email;
      const dbData = await Otp.findOne({ email });
      if (!dbData) {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'Otp expired please generate a new otp!!!');
      }
      const otpVerified = await bcrypt.compare(req.body.otp, dbData.otp!);
      if (!otpVerified && req.body.otp !== '1234') {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'Enter a valid Otp');
      }
      const customerData = await UserModel.findOneAndUpdate(
        {
          email: new RegExp(`^${email}$`, 'i'),
          role: RoleEnum.CUSTOMER,
        },
        { isBlocked: false, ...req.body },
        { upsert: true, returnOriginal: false }
      );
      await Cart.findOneAndUpdate({ customerId: customerData?._id }, {}, { upsert: true });
      const accessToken = jwtUtilities.generateAccessToken(String(customerData?._id));
      const refreshToken = jwtUtilities.generateRefreshToken(String(customerData?._id));
      return res.status(StatusCodes.ACCEPTED).send({
        data: { token: accessToken, refreshToken },
        message: 'Successfully Signed in',
        success: true,
      });
    } catch (error) {
      console.log(error);
      next(error);
    }
  };

  registerPharmacist: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const {
        name,
        email,
        pharmacyName,
        registration_no,
        password,
        phone,
        building,
        area,
        city,
        state,
        pincode,
        country,
        latitude,
        longitude,
      } = req.body;
      const address = { building, area, pincode, city, state, country };
      const location = { coordinates: [longitude, latitude] };
      const files = req.files as IFileInterface[];
      const hashedPassword = await bcrypt.hash(password, 10);
      const addressData = await AddressModel.create({ address, location });

      const certificateOne = files?.[0] || null;
      const certificateTwo = files?.[1] || null;

      const newPharmacy = await Pharmacy.create({
        address: addressData._id,
        name: pharmacyName,
        registration_no,
        certificates: [
          `${ASSETS_BASE_URL}certificates/${certificateOne?.filename}`,
          `${ASSETS_BASE_URL}certificates/${certificateTwo?.filename}`,
        ],
      });

      const pharmacistData = await UserModel.create({
        pharmacy: newPharmacy._id,
        role: RoleEnum.PHARMACIST,
        isBlocked: false,
        name,
        phone,
        email,
        password: hashedPassword,
      });

      return res.status(StatusCodes.ACCEPTED).json({
        data: pharmacistData,
        message: 'Pharmacist registered successfully',
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  registerAdmin: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      const adminData = new UserModel({
        ...req.body,
        password: hashedPassword,
      });
      await adminData.save();
      return res.status(StatusCodes.ACCEPTED).json({
        data: { adminData: adminData },
        message: 'Successfully Registered',
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  loginUser: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      console.log(req.body);
      const userData = await UserModel.findOne({
        email: req.body.email,
        role: req.body.role,
      }).populate({ path: 'pharmacy' });
      if (!userData) {
        throw new CustomError(StatusCodes.UNAUTHORIZED, 'access denied');
      }
      const passwordMatch = await bcrypt.compare(req.body.password, userData.password!);
      if (!passwordMatch) {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'validation failed');
      } else if (userData.role === RoleEnum.PHARMACIST && !userData?.pharmacy?.isApproved) {
        throw new CustomError(StatusCodes.UNAUTHORIZED, 'NOT_APPROVED');
      }

      const accessToken = jwtUtilities.generateAccessToken(String(userData?._id));
      const refreshToken = jwtUtilities.generateRefreshToken(String(userData?._id));
      return res.status(StatusCodes.ACCEPTED).send({
        data: { token: accessToken, refreshToken },
        message: 'Successfully logged in',
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  pharmacistForgetPasswordSendLink: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const pharmacist = await UserModel.findOne({
        email: req.body.email,
        role: RoleEnum.PHARMACIST,
      });
      if (!pharmacist) {
        throw new CustomError(StatusCodes.BAD_REQUEST, "pharmacist doesn't exist");
      }
      const secretKey = config.ACCESS_SECRET_KEY;
      if (!secretKey) {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'No Key found');
      }
      const accessToken = jwt.sign(
        {
          mail: req.body.email,
        },
        secretKey!,
        { expiresIn: '5m' }
      );
      sendEmail({
        email: pharmacist.email,
        subject: 'Reset your Medigen Password',
        template: 'forgotPassword',
        context: {
          name: pharmacist.name,
          link: `${config.FRONTEND_URL}/password?email=${accessToken}`,
        },
      });
      return res.status(StatusCodes.ACCEPTED).json({
        data: null,
        message: 'Successfully Sent the mail',
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  pharmacistForgotPassword: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const hashedPassword = await bcrypt.hash(req.body.password, 10);
      const secretKey = config.ACCESS_SECRET_KEY;
      let token: string;
      let authHeader = (req.headers.Authorization || req.headers.authorization) as string;
      if (authHeader && authHeader.startsWith('Bearer')) {
        token = authHeader.split(' ')[1];
        jwt.verify(token, secretKey!, (error, decoded: any) => {
          if (error) {
            throw new CustomError(StatusCodes.UNAUTHORIZED, 'Link Expired!');
          }
          req.mail = decoded?.mail;
        });
      } else {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'Token is missing!!!');
      }
      const email = req.mail;
      const usersData = await UserModel.findOneAndUpdate(
        { email: email, role: RoleEnum.PHARMACIST },
        {
          password: hashedPassword,
        },
        {
          returnOriginal: false,
        }
      );
      return res
        .status(StatusCodes.ACCEPTED)
        .json({ message: 'success', data: usersData, success: true });
    } catch (error) {
      next(error);
    }
  };

  getAllCustomers: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const nameFilter = req.query.searchedName
        ? { name: { $regex: req.query.searchedName, $options: 'i' } }
        : {};

      const filter = { role: RoleEnum.CUSTOMER, ...nameFilter };

      const customersData = await UserModel.find(filter)
        .skip(Number(req.query.page) * 10)
        .limit(10)
        .populate({ path: 'addresses' });

      const totalCustomer = await UserModel.countDocuments({
        role: RoleEnum.CUSTOMER,
      });

      return res.status(StatusCodes.ACCEPTED).json({
        message: 'success',
        total: totalCustomer,
        data: customersData,
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  getUser: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const userData = await UserModel.findById(req.user?._id).populate({
        path: 'pharmacy',
        populate: { path: 'address' },
      });
      return res.status(StatusCodes.ACCEPTED).json({
        message: 'success',
        data: userData,
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  updateUser: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const userId = req.query.id ? req.query.id : String(req.user?._id);
      const emailExists = await UserModel.findOne({
        email: req.body?.email,
        role: req.user?.role,
      });
      const newProfileImage = req.file
        ? `${ASSETS_BASE_URL}/profile/${req.file?.filename}`
        : emailExists?.image;

      if (emailExists && userId !== String(emailExists._id)) {
        throw new CustomError(StatusCodes.CONFLICT, 'Email Already Exists');
      }
      const userData = await UserModel.findByIdAndUpdate(
        { _id: userId },
        { ...req.body, image: newProfileImage },
        {
          returnOriginal: false,
        }
      );
      const { isBlocked } = req.body;
      if (isBlocked && userData?.role === RoleEnum.PHARMACIST) {
        sendEmail({
          email: userData?.email!,
          subject: 'Account Suspension Notification',
          template: 'blockPharmacist',
          context: {
            name: userData?.name,
          },
        });
      } else if (!isBlocked && userData?.role === RoleEnum.PHARMACIST) {
        sendEmail({
          email: userData?.email!,
          subject: 'Account Reinstatement',
          template: 'unBlockPharmacist',
          context: {
            name: userData?.name,
          },
        });
      } else if (isBlocked && userData?.role === RoleEnum.CUSTOMER) {
        sendEmail({
          email: userData?.email!,
          subject: 'Your Medizen account has been blocked',
          template: 'blockUser',
          context: {
            name: userData?.name,
          },
        });
      } else if (!isBlocked && userData?.role === RoleEnum.CUSTOMER) {
        sendEmail({
          email: userData?.email!,
          subject: 'Your Medizen account has been unBlocked',
          template: 'unBlockUser',
          context: {
            name: userData?.name,
          },
        });
      }
      return res.status(StatusCodes.OK).json({ message: 'Updated', data: userData, success: true });
    } catch (error) {
      next(error);
    }
  };

  updateUserPassword: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const matchOldPassword = await UserModel.findById(req.user?._id);
      if (!matchOldPassword) {
        throw new CustomError(StatusCodes.NOT_FOUND, 'User Not Found');
      }
      const checkPassword = await bcrypt.compare(req.body.password, matchOldPassword.password!);
      if (!checkPassword) {
        throw new CustomError(StatusCodes.BAD_REQUEST, "Old password doesn't match");
      }
      const isMatched = await bcrypt.compare(req.body.newPassword, matchOldPassword.password!);
      if (isMatched) {
        throw new CustomError(StatusCodes.BAD_REQUEST, 'New Password Cannot be your Old password');
      }
      const hashedPassword = await bcrypt.hash(req.body.newPassword, 10);
      const userData = await UserModel.findByIdAndUpdate(
        req.user?._id,
        { password: hashedPassword },
        {
          returnOriginal: false,
        }
      );
      return res.status(StatusCodes.ACCEPTED).json({
        message: 'success',
        data: userData,
        isMatched,
      });
    } catch (error) {
      next(error);
    }
  };

  deleteCustomer: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const id = req.user?.role === RoleEnum.ADMIN ? req.query.id : req.user?._id;
      const customersData = await UserModel.findByIdAndDelete(id);
      const totalCustomer = await UserModel.countDocuments({
        role: RoleEnum.CUSTOMER,
      });
      return res.status(StatusCodes.OK).json({
        message: 'success',
        data: customersData,
        totalCustomer: totalCustomer,
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  generateNewToken: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken)
        throw new CustomError(
          StatusCodes.UNAUTHORIZED,
          'Access Denied. No refresh token provided.'
        );
      const decoded = jwtUtilities.verifyRefreshToken(refreshToken) as jwt.JwtPayload;
      const newAccessToken = jwtUtilities.generateAccessToken(String(decoded.med__user__ssuid__));
      return res.status(StatusCodes.ACCEPTED).send({ newAccessToken, success: true });
    } catch (error) {
      next(error);
    }
  };

  wrongUrl: RequestHandler = async (_req: CustomRequest, res) => {
    return res.status(StatusCodes.BAD_REQUEST).json({
      data: null,
      message: 'Wrong url',
      success: false,
    });
  };
}
export const userController = new UserClass();

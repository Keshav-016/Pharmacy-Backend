import { StatusCodes } from "http-status-codes";
import Pharmacy from "../models/pharmaDataModel";
import { RequestHandler } from "express";
import { CustomRequest } from "../interface/requestInterface";
import UserModel from "../models/userModel";
import { RoleEnum } from "../enum/roleEnum";
import AddressModel from "../models/addressModel";
import { sendEmail } from "../services/nodeMailer";
import { pharmacistSchema } from "../validator/userValidation";

class PharmaDataControllers {
  getAllDetails: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const nameFilter = req.query.searchedPharmacy
        ? { name: { $regex: req.query.searchedPharmacy, $options: "i" } }
        : {};

      const totalPharmacies = await Pharmacy.countDocuments(nameFilter);

      const pharmacyData = await UserModel.aggregate(
        [
          {
            $match: {
              role: RoleEnum.PHARMACIST,
            },
          },
          {
            $lookup: {
              from: "pharmacies",
              localField: "pharmacy",
              foreignField: "_id",
              pipeline: [
                {
                  $lookup: {
                    from: "addresses",
                    localField: "address",
                    foreignField: "_id",
                    as: "address",
                  },
                },
                {
                  $unwind: {
                    path: "$address",
                  },
                },
              ],
              as: "pharmacy",
            },
          },
          {
            $unwind: "$pharmacy",
          },
          ...(req.query.searchedPharmacy && req.query.searchedPharmacy !== ""
            ? [
                {
                  $match: {
                    "pharmacy.name": {
                      $regex: req.query.searchedPharmacy,
                      $options: "i",
                    },
                  },
                },
              ]
            : []),
        ],
        [
          { $skip: Number(req.query.page) * 10 },
          { $limit: Number(req.query.page) },
        ]
      );

      return res.status(StatusCodes.ACCEPTED).json({
        data: { data: pharmacyData, total: totalPharmacies },
        message: "Success",
      });
    } catch (error) {
      next(error);
    }
  };

  approvePharmacy: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const pharmacist = await UserModel.findById(req.query.id);
      const pharmacy = await Pharmacy.findByIdAndUpdate(
        pharmacist?.pharmacy,
        { $set: { isApproved: true } },
        { returnOriginal: false }
      );

      sendEmail({
        email: pharmacist!.email,
        subject: "Approval from Medizen",
        template: "approvePharmacist",
        context: { name: pharmacist?.name },
      });

      return res.status(StatusCodes.OK).json({
        data: pharmacy,
        message: "Success",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  rejectPharmacy: RequestHandler = async (req: CustomRequest, res, next) => {
    try {
      const pharmacistData = await UserModel.findByIdAndDelete(req.query.id);
      const pharmaData = await Pharmacy.findByIdAndDelete(
        pharmacistData?.pharmacy
      );
      await AddressModel.findByIdAndDelete(pharmaData!.address);
      sendEmail({
        email: pharmacistData!.email,
        subject: "Rejection from Medizen",
        template: "rejectPharmacist",
        context: { name: pharmacistData?.name },
      });
      return res.status(StatusCodes.ACCEPTED).json({
        data: null,
        message: "Success",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };
  updatePharmacyrating: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const updatedData = await Pharmacy.findByIdAndUpdate(
        req.query.id,
        {
          rating: req.query.rating,
        },
        { returnOriginal: false }
      );
      return res.status(StatusCodes.ACCEPTED).json({
        data: updatedData,
        message: "Success",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };
}

const pharmaDataControllers = new PharmaDataControllers();
export default pharmaDataControllers;

import Medicine from "../models/medicineModel";
import { StatusCodes } from "http-status-codes";
import { RequestHandler } from "express";
import { CustomRequest } from "../interface/requestInterface";
import { IFileInterface } from "../interface/fileInterface";
import medicineSchemaValidator from "../validator/medicineSchemaValidator";
import { ASSETS_BASE_URL } from "../utils/constants";

class MedicineControllers {
  public addMedicine: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      req.body.compositions = JSON.parse(req.body.compositions);
      await medicineSchemaValidator.validate(req.body, { abortEarly: true });
      const nameArray = req.body.name.split(" ");
      const capitalizedName = nameArray.map(
        (word: string) =>
          `${word[0].toUpperCase()}${word.slice(1).toLowerCase()}`
      );
      const medicineName = capitalizedName.join(" ");
      const fileData = req.files as IFileInterface[];
      const images = fileData?.map(
        (item) => `${ASSETS_BASE_URL}${item.fieldname}/${item.filename}`
      );
      const medicine = new Medicine({
        ...req.body,
        images,
        name: medicineName,
      });
      await medicine.save();
      return res.status(StatusCodes.ACCEPTED).json({
        message: "Medicine added",
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  public getAllMedicines: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const skipData = Number(req.query.page) * 12;
      const nameFilter = req.query.searchedMedicine
        ? { name: { $regex: req.query.searchedMedicine, $options: "i" } }
        : {};
      const medicineData = await Medicine.find(nameFilter)
        .skip(skipData)
        .limit(12);
      const total = await Medicine.countDocuments(nameFilter);
      return res.status(StatusCodes.ACCEPTED).json({
        message: "Fetched",
        data: { medicineData, total },
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  public getMedicine: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const medicineData = await Medicine.findById(req.query.medicineId);
      return res
        .status(StatusCodes.ACCEPTED)
        .json({ message: "Fetched", data: medicineData, success: true });
    } catch (error) {
      next(error);
    }
  };

  public updateMedicine: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const nameArray = req.body.name.split(" ");
      const capitalizedName = nameArray.map(
        (word: string) =>
          `${word[0].toUpperCase()}${word.slice(1).toLowerCase()}`
      );
      const medicineName = capitalizedName.join(" ");
      const medicineData = await Medicine.findByIdAndUpdate(
        req.query.id,
        {
          ...req.body,
          name: medicineName,
        },
        { returnOriginal: false }
      );
      return res.status(StatusCodes.ACCEPTED).json({
        message: "Medicine Updated",
        data: medicineData,
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  public deleteMedicine: RequestHandler = async (
    req: CustomRequest,
    res,
    next
  ) => {
    try {
      const medicineData = await Medicine.findByIdAndDelete(req.query.id);
      return res.status(StatusCodes.ACCEPTED).json({
        message: "Medicine Deleted",
        data: medicineData,
        success: true,
      });
    } catch (error) {
      next(error);
    }
  };

  public wrongUrl: RequestHandler = (_req: CustomRequest, res, _next) => {
    return res.status(StatusCodes.BAD_REQUEST).json({
      data: null,
      message: "Wrong url",
      success: false,
    });
  };
}

const medicineControllers = new MedicineControllers();
export default medicineControllers;

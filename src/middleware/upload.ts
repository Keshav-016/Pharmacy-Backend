import { RequestHandler } from 'express';
import path from 'path';
import multer from 'multer';
import fs from 'fs';
import config from '../config/config';
import CustomError from '../services/ErrorHandler';
import { StatusCodes } from 'http-status-codes';
const fileSize = 1024 * 1024 * Number(config.FILE_SIZE_MULTIPLE);

const folderCheck = (innerFolder: string) => {
  const dir = path.join(__dirname, `../../src/uploads/${innerFolder}`);
  fs.mkdirSync(dir, { recursive: true });
};

const storage = multer.diskStorage({
  destination: async (_req: any, file: any, cb: any) => {
    cb(null, path.join(__dirname, `../../src/uploads/${file.fieldname}`));
  },
  filename: (_req: any, file: any, cb: any) => {
    const file_name = Date.now() + '-' + file.originalname;
    cb(null, file_name);
  },
});

const upload = multer({ storage: storage, limits: { fileSize: fileSize } });

export const certificateUpload: RequestHandler = (req, res, next) => {
  try {
    folderCheck('certificates');
    upload.array('certificates', 2)(req, res, function (err: any) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return next(new CustomError(StatusCodes.REQUEST_TOO_LONG, 'File size is too large!'));
      } else if (err) {
        return next(err);
      }
      next();
    });
  } catch (error) {
    next(error);
  }
};

export const prescriptionUpload: RequestHandler = (req, res, next) => {
  try {
    folderCheck('prescription');
    upload.array('prescription', 2)(req, res, function (err: any) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return next(new CustomError(StatusCodes.REQUEST_TOO_LONG, 'File size is too large!'));
      } else if (err) {
        return next(err);
      }
      next();
    });
  } catch (error) {
    next(error);
  }
};

export const profileImageUpload: RequestHandler = (req, res, next) => {
  try {
    folderCheck('profile');
    upload.single('profile')(req, res, function (err: any) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return next(new CustomError(StatusCodes.REQUEST_TOO_LONG, 'File size is too large!'));
      } else if (err) {
        return next(err);
      }
      next();
    });
  } catch (error) {
    next(error);
  }
};

export const medicineImageUpload: RequestHandler = (req, res, next) => {
  try {
    folderCheck('medicine');
    upload.array('medicine')(req, res, function (err: any) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return next(new CustomError(StatusCodes.REQUEST_TOO_LONG, 'File size is too large!'));
      } else if (err) {
        return next(err);
      }
      next();
    });
  } catch (error) {
    next(error);
  }
};

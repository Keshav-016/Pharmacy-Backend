import { RequestHandler } from 'express';
import { CustomRequest } from '../interface/requestInterface';
import { profilePictureSchema } from '../validator/userValidation';
import fs from 'fs';
import path from 'path';

export const profileImageValidator: RequestHandler = async (req: CustomRequest, _res, next) => {
  try {
    await profilePictureSchema.validate(req.file);
    next();
  } catch (error) {
    const oldImagePath = path.join(__dirname, '../../src/uploads', `profile/${req.file?.filename}`);
    fs.unlink(oldImagePath, (err) => {
      if (err) {
        if (err?.code === 'ENOENT') {
          console.warn('File not found, skipping deletion:', oldImagePath);
        } else {
          next(err);
        }
      }
    });
    next(error);
  }
};

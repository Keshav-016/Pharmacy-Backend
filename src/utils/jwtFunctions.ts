import jwt from "jsonwebtoken";
import config from "../config/config";
const accessJwtTokenSecret = config.ACCESS_SECRET_KEY;
const refreshJwtTokenSecret = config.REFRESH_SECRET_KEY;

class JWTUtilities {
  generateAccessToken = (userId: string) => {
    return jwt.sign({ med__user__ssuid__: userId }, accessJwtTokenSecret!, {
      expiresIn: "30m",
    });
  };

  generateRefreshToken = (userId: string) => {
    return jwt.sign({ med__user__ssuid__: userId }, refreshJwtTokenSecret!, {
      expiresIn: "7d",
    });
  };

  verifyAccessToken = (token: string) => {
    return jwt.verify(token, accessJwtTokenSecret!);
  };

  verifyRefreshToken = (token: string) => {
    return jwt.verify(token, refreshJwtTokenSecret!);
  };
}
const jwtUtilities = new JWTUtilities();
export default jwtUtilities;

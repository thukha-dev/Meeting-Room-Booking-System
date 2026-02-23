import jwt from "jsonwebtoken";
import { env } from "../../config/env";
import { ERROR_CODES } from "../../shared/constants";
import { AppError } from "../../shared/errors";
import { verifyPassword } from "../../shared/utils/password";
import { UserModel } from "../users/user.model";

export const login = async (name: string, password: string) => {
  const user = await UserModel.findOne({ name }).lean();

  if (!user || !verifyPassword(password, user.passwordHash)) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Invalid credentials.");
  }

  const token = jwt.sign(
    {
      sub: user._id.toString(),
      role: user.role,
      name: user.name,
    },
    env.JWT_SECRET,
    { expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions["expiresIn"] },
  );

  return {
    token,
    user: {
      id: user._id.toString(),
      name: user.name,
      role: user.role,
    },
  };
};

export const getMe = async (userId: string) => {
  const user = await UserModel.findById(userId).lean();

  if (!user) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found.");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    role: user.role,
  };
};

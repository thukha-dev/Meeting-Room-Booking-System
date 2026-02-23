import mongoose from "mongoose";
import { BookingModel } from "../bookings/booking.model";
import { UserModel } from "./user.model";
import type { Role } from "../../shared/constants";
import { ERROR_CODES } from "../../shared/constants";
import { AppError } from "../../shared/errors";
import type { AuthUser } from "../../shared/types";
import { hashPassword, verifyPassword } from "../../shared/utils/password";

export const listUsers = async () => {
  const users = await UserModel.find().sort({ createdAt: 1 }).lean();
  return users.map((user) => ({
    id: user._id.toString(),
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  }));
};

export const createUser = async (input: { name: string; role: Role; password: string }) => {
  const user = await UserModel.create({
    name: input.name,
    role: input.role,
    passwordHash: hashPassword(input.password),
  });

  return {
    id: user._id.toString(),
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  };
};

export const changeOwnPassword = async (requester: AuthUser, currentPassword: string, newPassword: string) => {
  const user = await UserModel.findById(requester.id);

  if (!user) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found.");
  }

  if (!verifyPassword(currentPassword, user.passwordHash)) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Current password is invalid.");
  }

  user.passwordHash = hashPassword(newPassword);
  await user.save();

  return { updated: true };
};

export const resetUserPassword = async (id: string, newPassword: string) => {
  const user = await UserModel.findById(id);

  if (!user) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found.");
  }

  user.passwordHash = hashPassword(newPassword);
  await user.save();

  return { updated: true };
};

export const updateUserRole = async (id: string, role: Role) => {
  const user = await UserModel.findByIdAndUpdate(id, { role }, { new: true }).lean();

  if (!user) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found.");
  }

  return {
    id: user._id.toString(),
    name: user.name,
    role: user.role,
    createdAt: user.createdAt,
  };
};

export const deleteUserCascade = async (id: string) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const user = await UserModel.findById(id).session(session);
    if (!user) {
      throw new AppError(404, ERROR_CODES.NOT_FOUND, "User not found.");
    }

    const deletedBookings = await BookingModel.deleteMany({ userId: user._id }).session(session);
    const deletedUser = await UserModel.deleteOne({ _id: user._id }).session(session);

    await session.commitTransaction();

    return {
      deletedUserId: id,
      deletedBookingsCount: deletedBookings.deletedCount,
      deletedUsersCount: deletedUser.deletedCount,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

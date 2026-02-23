import { Types } from "mongoose";
import { ERROR_CODES, ROLES } from "../../shared/constants";
import { AppError } from "../../shared/errors";
import { hasOverlap, isValidBookingRange } from "../../shared/utils/overlap";
import { BookingModel } from "./booking.model";
import type { AuthUser } from "../../shared/types";
import { UserModel } from "../users/user.model";

export const listBookings = async () => {
  const bookings = await BookingModel.find().sort({ startTime: 1 }).lean();
  const uniqueUserIds = [...new Set(bookings.map((booking) => booking.userId.toString()))];
  const users = await UserModel.find({ _id: { $in: uniqueUserIds } }).select("name").lean();
  const userNameById = new Map(users.map((user) => [user._id.toString(), user.name]));

  return bookings.map((booking) => ({
    id: booking._id.toString(),
    userId: booking.userId.toString(),
    userName: userNameById.get(booking.userId.toString()) ?? "Unknown User",
    startTime: booking.startTime,
    endTime: booking.endTime,
    createdAt: booking.createdAt,
  }));
};

export const createBooking = async (requester: AuthUser, startTimeIso: string, endTimeIso: string) => {
  if (requester.role === ROLES.ADMIN) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, "You are not allowed to create bookings.");
  }

  const startTime = new Date(startTimeIso);
  const endTime = new Date(endTimeIso);

  if (Number.isNaN(startTime.getTime()) || Number.isNaN(endTime.getTime()) || !isValidBookingRange(startTime, endTime)) {
    throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, "Invalid booking time range.", {
      startTime: startTimeIso,
      endTime: endTimeIso,
    });
  }

  const maybeOverlap = await BookingModel.findOne({
    startTime: { $lt: endTime },
    endTime: { $gt: startTime },
  }).lean();

  if (maybeOverlap) {
    const overlaps = hasOverlap(startTime, endTime, maybeOverlap.startTime, maybeOverlap.endTime);
    if (overlaps) {
      throw new AppError(409, ERROR_CODES.BOOKING_OVERLAP, "Booking overlaps with an existing booking.", {
        startTime: startTimeIso,
        endTime: endTimeIso,
      });
    }
  }

  const booking = await BookingModel.create({
    userId: new Types.ObjectId(requester.id),
    startTime,
    endTime,
  });

  return {
    id: booking._id.toString(),
    userId: booking.userId.toString(),
    userName: requester.name,
    startTime: booking.startTime,
    endTime: booking.endTime,
    createdAt: booking.createdAt,
  };
};

export const deleteBooking = async (requester: AuthUser, bookingId: string) => {
  const booking = await BookingModel.findById(bookingId);

  if (!booking) {
    throw new AppError(404, ERROR_CODES.NOT_FOUND, "Booking not found.");
  }

  const isOwnerOrAdmin = requester.role === ROLES.OWNER || requester.role === ROLES.ADMIN;
  const isSelfBooking = booking.userId.toString() === requester.id;

  if (!isOwnerOrAdmin && !isSelfBooking) {
    throw new AppError(403, ERROR_CODES.FORBIDDEN, "You are not allowed to delete this booking.");
  }

  await BookingModel.deleteOne({ _id: booking._id });

  return { deletedBookingId: bookingId };
};

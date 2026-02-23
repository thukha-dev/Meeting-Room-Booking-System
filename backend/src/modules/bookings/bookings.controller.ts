import type { Request, Response } from "express";
import * as bookingsService from "./bookings.service";

export const listBookings = async (_req: Request, res: Response): Promise<void> => {
  const bookings = await bookingsService.listBookings();
  res.status(200).json(bookings);
};

export const createBooking = async (req: Request, res: Response): Promise<void> => {
  const booking = await bookingsService.createBooking(req.user!, req.body.startTime, req.body.endTime);
  res.status(201).json(booking);
};

export const deleteBooking = async (req: Request, res: Response): Promise<void> => {
  const { id } = req.params as { id: string };
  const result = await bookingsService.deleteBooking(req.user!, id);
  res.status(200).json(result);
};

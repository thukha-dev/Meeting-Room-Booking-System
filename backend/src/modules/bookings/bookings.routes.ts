import { Router } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { validateBody, validateParams } from "../../middleware/validate";
import * as bookingsController from "./bookings.controller";
import { bookingIdParamSchema, createBookingSchema } from "./bookings.schemas";

export const bookingsRouter = Router();

bookingsRouter.get("/", asyncHandler(bookingsController.listBookings));
bookingsRouter.post("/", validateBody(createBookingSchema), asyncHandler(bookingsController.createBooking));
bookingsRouter.delete("/:id", validateParams(bookingIdParamSchema), asyncHandler(bookingsController.deleteBooking));

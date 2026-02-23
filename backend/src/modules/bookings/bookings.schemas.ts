import { z } from "zod";

export const createBookingSchema = z.object({
  startTime: z.string().datetime(),
  endTime: z.string().datetime(),
});

export const bookingIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId"),
});

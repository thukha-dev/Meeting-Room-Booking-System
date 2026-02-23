import { Schema, model, type InferSchemaType, Types } from "mongoose";

const bookingSchema = new Schema(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    startTime: { type: Date, required: true },
    endTime: { type: Date, required: true },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

bookingSchema.index({ userId: 1 });
bookingSchema.index({ startTime: 1 });
bookingSchema.index({ endTime: 1 });
bookingSchema.index({ startTime: 1, endTime: 1 });

export type BookingDocument = InferSchemaType<typeof bookingSchema> & {
  _id: Types.ObjectId;
};

export const BookingModel = model("Booking", bookingSchema);

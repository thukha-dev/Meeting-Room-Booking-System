import { Schema, model, type InferSchemaType } from "mongoose";
import { ROLES } from "../../shared/constants";

const userSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    passwordHash: { type: String, required: true },
    role: {
      type: String,
      required: true,
      enum: [ROLES.ADMIN, ROLES.OWNER, ROLES.USER],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    versionKey: false,
  },
);

export type UserDocument = InferSchemaType<typeof userSchema> & { _id: string };

export const UserModel = model("User", userSchema);

import { z } from "zod";
import { ROLES } from "../../shared/constants";

export const objectIdParamSchema = z.object({
  id: z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId"),
});

export const createUserSchema = z.object({
  name: z.string().trim().min(1, "name is required"),
  password: z.string().min(1, "password is required"),
  role: z.enum([ROLES.ADMIN, ROLES.OWNER, ROLES.USER]),
});

export const updateUserRoleSchema = z.object({
  role: z.enum([ROLES.ADMIN, ROLES.OWNER, ROLES.USER]),
});

export const changeOwnPasswordSchema = z.object({
  currentPassword: z.string().min(1, "currentPassword is required"),
  newPassword: z.string().min(1, "newPassword is required"),
});

export const resetPasswordSchema = z.object({
  newPassword: z.string().min(1, "newPassword is required"),
});

import { z } from "zod";

export const loginSchema = z.object({
  name: z.string().trim().min(1, "name is required"),
  password: z.string().min(1, "password is required"),
});

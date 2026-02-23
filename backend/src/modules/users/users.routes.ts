import { Router } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { requireRoles } from "../../middleware/requireRoles";
import { validateBody, validateParams } from "../../middleware/validate";
import { ROLES } from "../../shared/constants";
import * as usersController from "./users.controller";
import {
  changeOwnPasswordSchema,
  createUserSchema,
  objectIdParamSchema,
  resetPasswordSchema,
  updateUserRoleSchema,
} from "./users.schemas";

export const usersRouter = Router();

usersRouter.get("/", requireRoles(ROLES.ADMIN), asyncHandler(usersController.listUsers));
usersRouter.post("/", requireRoles(ROLES.ADMIN), validateBody(createUserSchema), asyncHandler(usersController.createUser));
usersRouter.patch(
  "/me/password",
  validateBody(changeOwnPasswordSchema),
  asyncHandler(usersController.changeOwnPassword),
);
usersRouter.patch(
  "/:id/role",
  requireRoles(ROLES.ADMIN),
  validateParams(objectIdParamSchema),
  validateBody(updateUserRoleSchema),
  asyncHandler(usersController.updateUserRole),
);
usersRouter.patch(
  "/:id/password",
  requireRoles(ROLES.ADMIN),
  validateParams(objectIdParamSchema),
  validateBody(resetPasswordSchema),
  asyncHandler(usersController.resetUserPassword),
);
usersRouter.delete(
  "/:id",
  requireRoles(ROLES.ADMIN),
  validateParams(objectIdParamSchema),
  asyncHandler(usersController.deleteUser),
);

import { Router } from "express";
import { asyncHandler } from "../../middleware/asyncHandler";
import { requireRoles } from "../../middleware/requireRoles";
import { ROLES } from "../../shared/constants";
import * as reportsController from "./reports.controller";

export const reportsRouter = Router();

reportsRouter.get(
  "/bookings-by-user",
  requireRoles(ROLES.OWNER, ROLES.ADMIN),
  asyncHandler(reportsController.bookingsByUser),
);
reportsRouter.get(
  "/usage-summary",
  requireRoles(ROLES.OWNER, ROLES.ADMIN),
  asyncHandler(reportsController.usageSummary),
);

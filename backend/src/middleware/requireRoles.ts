import type { NextFunction, Request, Response } from "express";
import type { Role } from "../shared/constants";
import { ERROR_CODES } from "../shared/constants";
import { AppError } from "../shared/errors";

export const requireRoles = (...allowedRoles: Role[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const role = req.user?.role;

    if (!role || !allowedRoles.includes(role)) {
      throw new AppError(403, ERROR_CODES.FORBIDDEN, "You are not allowed to perform this action.");
    }

    next();
  };
};

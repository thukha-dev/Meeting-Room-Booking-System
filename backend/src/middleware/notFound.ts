import type { NextFunction, Request, Response } from "express";
import { ERROR_CODES } from "../shared/constants";
import { AppError } from "../shared/errors";

export const notFound = (_req: Request, _res: Response, next: NextFunction): void => {
  next(new AppError(404, ERROR_CODES.NOT_FOUND, "Route not found."));
};

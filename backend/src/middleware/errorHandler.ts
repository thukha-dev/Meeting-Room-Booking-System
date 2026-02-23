import type { NextFunction, Request, Response } from "express";
import { env } from "../config/env";
import { ERROR_CODES } from "../shared/constants";
import { AppError } from "../shared/errors";

export const errorHandler = (err: unknown, _req: Request, res: Response, _next: NextFunction): void => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      error: {
        code: err.code,
        message: err.message,
        details: err.details ?? {},
      },
    });
    return;
  }

  if (env.NODE_ENV !== "production") {
    // eslint-disable-next-line no-console
    console.error(err);
  }

  res.status(500).json({
    error: {
      code: ERROR_CODES.INTERNAL_ERROR,
      message: "Internal server error.",
      details: {},
    },
  });
};

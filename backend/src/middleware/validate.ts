import type { NextFunction, Request, Response } from "express";
import type { AnyZodObject, ZodSchema } from "zod";
import { ERROR_CODES } from "../shared/constants";
import { AppError } from "../shared/errors";

export const validateBody = (schema: ZodSchema) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, "Request body validation failed.", result.error.flatten());
    }

    req.body = result.data;
    next();
  };
};

export const validateParams = (schema: AnyZodObject) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.params);

    if (!result.success) {
      throw new AppError(400, ERROR_CODES.VALIDATION_ERROR, "Request params validation failed.", result.error.flatten());
    }

    req.params = result.data;
    next();
  };
};

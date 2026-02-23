import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import { env } from "../config/env";
import { ERROR_CODES } from "../shared/constants";
import { AppError } from "../shared/errors";
import type { JwtPayload } from "../shared/types";

export const requireAuth = (req: Request, _res: Response, next: NextFunction): void => {
  const authHeader = req.header("Authorization");

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Missing or invalid authorization header.");
  }

  const token = authHeader.replace("Bearer ", "").trim();

  try {
    const payload = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    req.user = {
      id: payload.sub,
      role: payload.role,
      name: payload.name,
    };

    next();
  } catch {
    throw new AppError(401, ERROR_CODES.UNAUTHORIZED, "Invalid or expired token.");
  }
};

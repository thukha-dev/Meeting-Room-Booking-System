import type { Request, Response } from "express";
import * as authService from "./auth.service";

export const login = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.login(req.body.name, req.body.password);
  res.status(200).json(result);
};

export const me = async (req: Request, res: Response): Promise<void> => {
  const result = await authService.getMe(req.user!.id);
  res.status(200).json(result);
};

import type { Request, Response } from "express";
import * as reportsService from "./reports.service";

export const bookingsByUser = async (_req: Request, res: Response): Promise<void> => {
  const result = await reportsService.bookingsByUser();
  res.status(200).json(result);
};

export const usageSummary = async (_req: Request, res: Response): Promise<void> => {
  const result = await reportsService.usageSummary();
  res.status(200).json(result);
};

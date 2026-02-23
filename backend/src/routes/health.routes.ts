import { Router } from "express";
import { getDbHealth } from "../config/db";

export const healthRouter = Router();

healthRouter.get("/health", (_req, res) => {
  res.status(200).json({
    status: "ok",
    db: getDbHealth(),
  });
});

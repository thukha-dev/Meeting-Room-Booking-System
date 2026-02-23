import cors from "cors";
import express from "express";
import { env } from "./config/env";
import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { healthRouter } from "./routes/health.routes";
import { apiV1Router } from "./routes/v1";

export const app = express();

app.use(
  cors({
    origin: env.CORS_ORIGIN,
  }),
);
app.use(express.json());

app.use(healthRouter);
app.use("/api/v1", apiV1Router);

app.use(notFound);
app.use(errorHandler);

import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth";
import { authRouter } from "../modules/auth/auth.routes";
import { bookingsRouter } from "../modules/bookings/bookings.routes";
import { reportsRouter } from "../modules/reports/reports.routes";
import { usersRouter } from "../modules/users/users.routes";

export const apiV1Router = Router();

apiV1Router.use("/auth", authRouter);
apiV1Router.use(requireAuth);
apiV1Router.use("/users", usersRouter);
apiV1Router.use("/bookings", bookingsRouter);
apiV1Router.use("/reports", reportsRouter);

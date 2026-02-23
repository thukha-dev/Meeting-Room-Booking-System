import { app } from "./app";
import { connectDb } from "./config/db";
import { env } from "./config/env";

const start = async (): Promise<void> => {
  await connectDb();

  app.listen(env.PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend running on port ${env.PORT}`);
  });
};

start().catch((err) => {
  // eslint-disable-next-line no-console
  console.error("Failed to start server", err);
  process.exit(1);
});

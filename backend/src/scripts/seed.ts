import { connectDb, disconnectDb } from "../config/db";
import { BookingModel } from "../modules/bookings/booking.model";
import { UserModel } from "../modules/users/user.model";
import { ROLES, type Role } from "../shared/constants";
import { hashPassword } from "../shared/utils/password";

type SeedUser = {
  name: string;
  role: Role;
  password: string;
};

const seedUsers: SeedUser[] = [
  { name: "Admin User", role: ROLES.ADMIN, password: "admin123" },
  { name: "Owner User", role: ROLES.OWNER, password: "owner123" },
  { name: "User One", role: ROLES.USER, password: "userone123" },
  { name: "User Two", role: ROLES.USER, password: "usertwo123" },
];

const ensureUser = async (input: SeedUser) => {
  const existing = await UserModel.findOne({ name: input.name }).lean();

  if (existing) {
    return existing;
  }

  return UserModel.create({
    name: input.name,
    role: input.role,
    passwordHash: hashPassword(input.password),
  });
};

const seed = async (): Promise<void> => {
  await connectDb();

  const users = await Promise.all(seedUsers.map((user) => ensureUser(user)));

  const owner = users.find((user) => user.role === ROLES.OWNER);
  const firstUser = users.find((user) => user.name === "User One");

  if (!owner || !firstUser) {
    throw new Error("Failed to prepare seed users.");
  }

  const bookingsCount = await BookingModel.countDocuments();

  if (bookingsCount === 0) {
    await BookingModel.insertMany([
      {
        userId: owner._id,
        startTime: new Date("2026-02-24T09:00:00Z"),
        endTime: new Date("2026-02-24T10:00:00Z"),
      },
      {
        userId: firstUser._id,
        startTime: new Date("2026-02-24T10:00:00Z"),
        endTime: new Date("2026-02-24T11:00:00Z"),
      },
    ]);
  }

  // eslint-disable-next-line no-console
  console.log("Seed complete", {
    users: await UserModel.countDocuments(),
    bookings: await BookingModel.countDocuments(),
  });
};

seed()
  .catch((error) => {
    // eslint-disable-next-line no-console
    console.error("Seed failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDb();
  });

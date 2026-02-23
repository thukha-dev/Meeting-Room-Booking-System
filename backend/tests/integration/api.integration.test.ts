import request from "supertest";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";

const hasTestMongo = Boolean(process.env.TEST_MONGODB_URI);

describe.runIf(hasTestMongo)("API integration", () => {
  let app: import("express").Express;
  let connectDb: () => Promise<void>;
  let disconnectDb: () => Promise<void>;
  let UserModel: any;
  let BookingModel: any;
  let hashPassword: (password: string) => string;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
    process.env.MONGODB_DB_NAME = process.env.TEST_MONGODB_DB_NAME ?? "meeting_room_booking_test";
    process.env.JWT_SECRET = process.env.JWT_SECRET ?? "test-secret";
    process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN ?? "1d";
    process.env.CORS_ORIGIN = process.env.CORS_ORIGIN ?? "http://localhost:5173";

    ({ connectDb, disconnectDb } = await import("../../src/config/db"));
    ({ app } = await import("../../src/app"));
    ({ UserModel } = await import("../../src/modules/users/user.model"));
    ({ BookingModel } = await import("../../src/modules/bookings/booking.model"));
    ({ hashPassword } = await import("../../src/shared/utils/password"));

    await connectDb();
  });

  afterEach(async () => {
    await BookingModel.deleteMany({});
    await UserModel.deleteMany({});
  });

  afterAll(async () => {
    await disconnectDb();
  });

  const createUser = async (input: { name: string; role: "admin" | "owner" | "user"; password: string }) => {
    return UserModel.create({
      name: input.name,
      role: input.role,
      passwordHash: hashPassword(input.password),
    });
  };

  const loginAs = async (name: string, password: string) => {
    const response = await request(app).post("/api/v1/auth/login").send({ name, password });
    expect(response.status).toBe(200);
    return response.body.token as string;
  };

  it("denies admin booking creation", async () => {
    const admin = await createUser({ name: "Admin", role: "admin", password: "admin" });
    const token = await loginAs(admin.name, "admin");

    const response = await request(app)
      .post("/api/v1/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        startTime: "2026-02-23T12:00:00Z",
        endTime: "2026-02-23T13:00:00Z",
      });

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("FORBIDDEN");
  });

  it("prevents user from deleting another user's booking", async () => {
    const userA = await createUser({ name: "User A", role: "user", password: "a" });
    const userB = await createUser({ name: "User B", role: "user", password: "b" });

    const booking = await BookingModel.create({
      userId: userA._id,
      startTime: new Date("2026-02-23T10:00:00Z"),
      endTime: new Date("2026-02-23T11:00:00Z"),
    });

    const token = await loginAs(userB.name, "b");

    const response = await request(app)
      .delete(`/api/v1/bookings/${booking._id.toString()}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(403);
    expect(response.body.error.code).toBe("FORBIDDEN");
  });

  it("allows owner to delete any booking including past booking", async () => {
    const owner = await createUser({ name: "Owner", role: "owner", password: "owner" });
    const user = await createUser({ name: "User", role: "user", password: "user" });

    const booking = await BookingModel.create({
      userId: user._id,
      startTime: new Date("2026-01-01T10:00:00Z"),
      endTime: new Date("2026-01-01T11:00:00Z"),
    });

    const token = await loginAs(owner.name, "owner");

    const response = await request(app)
      .delete(`/api/v1/bookings/${booking._id.toString()}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.deletedBookingId).toBe(booking._id.toString());
  });

  it("rejects overlapping booking creation", async () => {
    const user = await createUser({ name: "User", role: "user", password: "user" });
    const token = await loginAs(user.name, "user");

    const first = await request(app)
      .post("/api/v1/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        startTime: "2026-02-23T10:00:00Z",
        endTime: "2026-02-23T11:00:00Z",
      });

    expect(first.status).toBe(201);

    const second = await request(app)
      .post("/api/v1/bookings")
      .set("Authorization", `Bearer ${token}`)
      .send({
        startTime: "2026-02-23T10:30:00Z",
        endTime: "2026-02-23T11:30:00Z",
      });

    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe("BOOKING_OVERLAP");
  });

  it("cascade deletes bookings when admin deletes user", async () => {
    const admin = await createUser({ name: "Admin", role: "admin", password: "admin" });
    const target = await createUser({ name: "Target", role: "user", password: "target" });

    await BookingModel.create({
      userId: target._id,
      startTime: new Date("2026-02-23T13:00:00Z"),
      endTime: new Date("2026-02-23T14:00:00Z"),
    });

    const token = await loginAs(admin.name, "admin");

    const response = await request(app)
      .delete(`/api/v1/users/${target._id.toString()}`)
      .set("Authorization", `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.deletedBookingsCount).toBe(1);

    const deletedUser = await UserModel.findById(target._id);
    const bookings = await BookingModel.find({ userId: target._id });

    expect(deletedUser).toBeNull();
    expect(bookings).toHaveLength(0);
  });

  it("denies reports for user and allows owner", async () => {
    const user = await createUser({ name: "User", role: "user", password: "user" });
    const owner = await createUser({ name: "Owner", role: "owner", password: "owner" });

    const userToken = await loginAs(user.name, "user");
    const ownerToken = await loginAs(owner.name, "owner");

    const denied = await request(app)
      .get("/api/v1/reports/usage-summary")
      .set("Authorization", `Bearer ${userToken}`);

    expect(denied.status).toBe(403);

    const allowed = await request(app)
      .get("/api/v1/reports/usage-summary")
      .set("Authorization", `Bearer ${ownerToken}`);

    expect(allowed.status).toBe(200);
    expect(allowed.body).toHaveProperty("totalBookings");
    expect(allowed.body).toHaveProperty("perUser");
  });

  it("allows user to change own password", async () => {
    const user = await createUser({ name: "Pass User", role: "user", password: "oldpass" });
    const token = await loginAs(user.name, "oldpass");

    const changed = await request(app)
      .patch("/api/v1/users/me/password")
      .set("Authorization", `Bearer ${token}`)
      .send({ currentPassword: "oldpass", newPassword: "newpass" });

    expect(changed.status).toBe(200);
    expect(changed.body.updated).toBe(true);

    const oldLogin = await request(app).post("/api/v1/auth/login").send({ name: user.name, password: "oldpass" });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app).post("/api/v1/auth/login").send({ name: user.name, password: "newpass" });
    expect(newLogin.status).toBe(200);
  });

  it("allows admin to reset any user's password", async () => {
    const admin = await createUser({ name: "Reset Admin", role: "admin", password: "adminpass" });
    const target = await createUser({ name: "Reset Target", role: "user", password: "targetpass" });

    const adminToken = await loginAs(admin.name, "adminpass");

    const reset = await request(app)
      .patch(`/api/v1/users/${target._id.toString()}/password`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ newPassword: "newtargetpass" });

    expect(reset.status).toBe(200);
    expect(reset.body.updated).toBe(true);

    const oldLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ name: target.name, password: "targetpass" });
    expect(oldLogin.status).toBe(401);

    const newLogin = await request(app)
      .post("/api/v1/auth/login")
      .send({ name: target.name, password: "newtargetpass" });
    expect(newLogin.status).toBe(200);
  });
});

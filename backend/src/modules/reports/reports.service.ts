import { BookingModel } from "../bookings/booking.model";
import { UserModel } from "../users/user.model";

export const bookingsByUser = async () => {
  const users = await UserModel.find().sort({ createdAt: 1 }).lean();
  const bookings = await BookingModel.find().sort({ startTime: 1 }).lean();

  const bookingsMap = new Map<string, typeof bookings>();

  for (const booking of bookings) {
    const key = booking.userId.toString();
    const current = bookingsMap.get(key) ?? [];
    current.push(booking);
    bookingsMap.set(key, current);
  }

  return users.map((user) => ({
    user: {
      id: user._id.toString(),
      name: user.name,
      role: user.role,
    },
    bookings: (bookingsMap.get(user._id.toString()) ?? []).map((booking) => ({
      id: booking._id.toString(),
      startTime: booking.startTime,
      endTime: booking.endTime,
      createdAt: booking.createdAt,
    })),
  }));
};

export const usageSummary = async () => {
  const perUser = await BookingModel.aggregate<{
    _id: unknown;
    bookingsCount: number;
  }>([
    { $group: { _id: "$userId", bookingsCount: { $sum: 1 } } },
  ]);

  const users = await UserModel.find().lean();
  const userMap = new Map(users.map((user) => [user._id.toString(), user]));

  return {
    totalBookings: perUser.reduce((sum, row) => sum + row.bookingsCount, 0),
    perUser: perUser
      .map((row) => {
        const userId = String(row._id);
        const user = userMap.get(userId);

        if (!user) return null;

        return {
          userId,
          name: user.name,
          role: user.role,
          bookingsCount: row.bookingsCount,
        };
      })
      .filter((row): row is NonNullable<typeof row> => row !== null),
  };
};

import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { ensureDefaultRooms } from "@/lib/rooms-service";
import { serializeBooking, serializeUser } from "@/lib/serializers";
import Booking from "@/models/Booking";
import Room from "@/models/Room";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    await ensureDefaultRooms();

    const [totalUsers, totalRooms, totalBookings, revenueAgg, recentBookings, recentUsers, roomsByStatus] = await Promise.all([
      User.countDocuments(),
      Room.countDocuments(),
      Booking.countDocuments(),
      Booking.aggregate([{ $match: { paymentStatus: "paid" } }, { $group: { _id: null, total: { $sum: "$totalPrice" } } }]),
      Booking.find().populate("userId", "name email role").populate("roomId").sort({ createdAt: -1 }).limit(6),
      User.find().sort({ createdAt: -1 }).limit(6),
      Room.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }])
    ]);

    return NextResponse.json({
      totals: {
        users: totalUsers,
        rooms: totalRooms,
        bookings: totalBookings,
        revenue: revenueAgg[0]?.total || 0
      },
      recentBookings: recentBookings.map(serializeBooking),
      recentUsers: recentUsers.map(serializeUser),
      occupancy: roomsByStatus.reduce((acc, item) => ({ ...acc, [item._id || "unknown"]: item.count }), {})
    });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not load admin summary." }, { status: 500 });
  }
}

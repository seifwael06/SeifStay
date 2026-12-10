import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeBooking } from "@/lib/serializers";
import Booking from "@/models/Booking";
import "@/models/Room";
import "@/models/User";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const bookings = await Booking.find().populate("userId", "name email role").populate("roomId").sort({ createdAt: -1 });
    return NextResponse.json({ bookings: bookings.map(serializeBooking) });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not load bookings." }, { status: 500 });
  }
}

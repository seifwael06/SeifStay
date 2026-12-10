import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeBooking } from "@/lib/serializers";
import Booking from "@/models/Booking";
import CheckIn from "@/models/CheckIn";
import "@/models/Room";
import "@/models/User";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) return NextResponse.json({ message: auth.message }, { status: auth.status });
    const { reference, bookingId } = await request.json();
    const value = bookingId || reference;
    if (typeof value !== "string" || !value.trim()) {
      return NextResponse.json({ valid: false, message: "A booking reference is required." }, { status: 400 });
    }
    const booking = await Booking.findOneAndUpdate(
      { bookingId: value.trim(), status: "reserved" },
      { $set: { status: "checked-in" } },
      { new: true }
    ).populate("userId", "name email role").populate("roomId");
    if (!booking) {
      const exists = await Booking.exists({ bookingId: value.trim() });
      return NextResponse.json({ valid: false, message: exists ? "Booking cannot be checked in again." : "Booking was not found." }, { status: exists ? 409 : 404 });
    }
    await CheckIn.create({ booking: booking._id, bookingId: booking.bookingId, userId: booking.userId._id, roomId: booking.roomId._id, status: "validated" });
    return NextResponse.json({ valid: true, message: "Guest check-in validated.", booking: serializeBooking(booking) });
  } catch {
    return NextResponse.json({ valid: false, message: "Could not complete check-in." }, { status: 500 });
  }
}

import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { sendBookingConfirmation } from "@/lib/email";
import { createCheckInQr } from "@/lib/qr";
import { serializeBooking } from "@/lib/serializers";
import { nightsBetween, validateDateRange } from "@/lib/validation";
import Booking from "@/models/Booking";
import Invoice from "@/models/Invoice";
import Room from "@/models/Room";
import User from "@/models/User";
import { allocateNights, finishAllocation, releaseAllocation } from "@/lib/booking-allocation";
import { randomUUID } from "crypto";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const filter = auth.user.role === "admin" ? {} : { userId: auth.user._id };
    const bookings = await Booking.find(filter)
      .populate("userId", "name email role")
      .populate("roomId")
      .sort({ createdAt: -1 });

    return NextResponse.json({ bookings: bookings.map(serializeBooking) });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not load bookings." }, { status: 500 });
  }
}

export async function POST(request) {
  let allocation;
  let bookingCreated = false;
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const payload = await request.json();
    const { roomId, guests = 1, paymentType = "deposit", notes } = payload;
    const dateRange = validateDateRange(payload.checkInDate, payload.checkOutDate);

    if (!dateRange.ok) {
      return NextResponse.json({ message: dateRange.message }, { status: 400 });
    }

    const room = await Room.findById(roomId);
    if (!room || room.availability === false || room.status === "maintenance") {
      return NextResponse.json({ message: "Selected room is not available." }, { status: 404 });
    }

    const guestCount = Number(guests);
    if (!Number.isInteger(guestCount) || guestCount < 1 || guestCount > room.capacity) {
      return NextResponse.json({ message: `Guest count must be between 1 and ${room.capacity}.` }, { status: 400 });
    }

    allocation = await allocateNights(room._id, dateRange.checkIn, dateRange.checkOut);

    const bookingId = `BKG-${randomUUID().slice(0, 12).toUpperCase()}`;
    const totalPrice = nightsBetween(dateRange.checkIn, dateRange.checkOut) * room.price;
    const qrToken = await createCheckInQr({ bookingId, guestId: auth.user._id.toString() });

    const normalizedPaymentStatus = "pending";
    const normalizedPaymentType = ["deposit", "full", "arrival"].includes(paymentType) ? paymentType : "deposit";
    const amountPaid = normalizedPaymentStatus === "paid"
      ? totalPrice
      : normalizedPaymentStatus === "deposit"
        ? Math.ceil(totalPrice * 0.3)
        : 0;
    const booking = await Booking.create({
      bookingId,
      reference: bookingId,
      userId: auth.user._id,
      userName: auth.user.name,
      userEmail: auth.user.email,
      roomId: room._id,
      roomName: room.name,
      guest: auth.user._id,
      room: room._id,
      checkInDate: dateRange.checkIn,
      checkOutDate: dateRange.checkOut,
      checkIn: dateRange.checkIn,
      checkOut: dateRange.checkOut,
      guests: guestCount,
      status: "reserved",
      paymentStatus: normalizedPaymentStatus,
      paymentType: normalizedPaymentType,
      depositAmount: Math.ceil(totalPrice * 0.3),
      amountPaid,
      totalPrice,
      qrToken,
      notes
    });
    bookingCreated = true;
    await finishAllocation(allocation, booking._id, room._id);

    const invoiceNumber = `INV-${randomUUID().slice(0, 12).toUpperCase()}`;
    const [, invoice] = await Promise.all([
      User.findByIdAndUpdate(auth.user._id, { $addToSet: { bookings: booking._id } }),
      Invoice.create({
        booking: booking._id,
        number: invoiceNumber,
        lineItems: [{ label: room.name, quantity: nightsBetween(dateRange.checkIn, dateRange.checkOut), unitPrice: room.price }],
        total: totalPrice,
        status: normalizedPaymentStatus === "paid" ? "paid" : "pending"
      })
    ]);

    const populated = await Booking.findById(booking._id).populate("userId", "name email role").populate("roomId");
    const email = await sendBookingConfirmation({ to: auth.user.email, booking: populated, invoice });
    return NextResponse.json({ booking: serializeBooking(populated), email }, { status: 201 });
  } catch (error) {
    if (allocation && !bookingCreated) await releaseAllocation(allocation.allocationId);
    if (error.code === "BOOKING_CONFLICT") return NextResponse.json({ message: "Selected room is not available for these dates." }, { status: 409 });
    return NextResponse.json({ message: error.message || "Could not create booking." }, { status: 500 });
  }
}

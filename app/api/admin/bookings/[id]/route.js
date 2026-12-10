import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeBooking } from "@/lib/serializers";
import { nightsBetween, validateDateRange } from "@/lib/validation";
import Booking from "@/models/Booking";
import Invoice from "@/models/Invoice";
import Room from "@/models/Room";
import User from "@/models/User";
import BookingNight from "@/models/BookingNight";
import { allocateNights, finishAllocation, releaseAllocation } from "@/lib/booking-allocation";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  let allocation;
  let updatedBooking = false;
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const payload = await request.json();
    const { id } = await params;
    const booking = await Booking.findById(id).populate("roomId");

    if (!booking) {
      return NextResponse.json({ message: "Booking was not found." }, { status: 404 });
    }

    const update = {};
    if (payload.status) update.status = payload.status;
    if (payload.paymentStatus) update.paymentStatus = payload.paymentStatus;
    if (payload.guests !== undefined) update.guests = Number(payload.guests);
    if (payload.notes !== undefined) update.notes = payload.notes;

    if (payload.checkInDate && payload.checkOutDate) {
      const dateRange = validateDateRange(payload.checkInDate, payload.checkOutDate);
      if (!dateRange.ok) {
        return NextResponse.json({ message: dateRange.message }, { status: 400 });
      }

      const room = booking.roomId || await Room.findById(booking.roomId);
      if ((payload.status || booking.status) !== "cancelled") {
        allocation = await allocateNights(room._id, dateRange.checkIn, dateRange.checkOut, booking._id);
      }
      update.checkInDate = dateRange.checkIn;
      update.checkOutDate = dateRange.checkOut;
      update.checkIn = dateRange.checkIn;
      update.checkOut = dateRange.checkOut;
      update.totalPrice = nightsBetween(dateRange.checkIn, dateRange.checkOut) * Number(room.price || 0);
      update.depositAmount = Math.ceil(update.totalPrice * 0.3);
      update.amountPaid = update.paymentStatus === "paid"
        ? update.totalPrice
        : update.paymentStatus === "deposit"
          ? update.depositAmount
          : booking.amountPaid || 0;
    } else if (payload.paymentStatus) {
      update.amountPaid = payload.paymentStatus === "paid"
        ? booking.totalPrice
        : payload.paymentStatus === "deposit"
          ? booking.depositAmount || Math.ceil(booking.totalPrice * 0.3)
          : 0;
    }

    if (booking.status === "cancelled" && payload.status && payload.status !== "cancelled" && !allocation) {
      allocation = await allocateNights(booking.roomId._id, booking.checkInDate, booking.checkOutDate, booking._id);
    }
    const updated = await Booking.findByIdAndUpdate(id, { $set: update }, { new: true, runValidators: true })
      .populate("userId", "name email role")
      .populate("roomId");
    updatedBooking = true;
    if (allocation) await finishAllocation(allocation, updated._id, updated.roomId._id);
    if (updated.status === "cancelled") await BookingNight.deleteMany({ booking: updated._id });

    if (update.totalPrice !== undefined) {
      await Invoice.findOneAndUpdate(
        { booking: updated._id },
        {
          $set: {
            lineItems: [{ label: updated.roomName, quantity: nightsBetween(updated.checkInDate, updated.checkOutDate), unitPrice: updated.roomId?.price || 0 }],
            total: updated.totalPrice,
            status: updated.paymentStatus === "paid" ? "paid" : "pending"
          }
        }
      );
    }

    return NextResponse.json({ booking: serializeBooking(updated) });
  } catch (error) {
    if (allocation && !updatedBooking) await releaseAllocation(allocation.allocationId);
    if (error.code === "BOOKING_CONFLICT") return NextResponse.json({ message: "Selected room is not available for these dates." }, { status: 409 });
    return NextResponse.json({ message: error.message || "Could not update booking." }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const { id } = await params;
    const booking = await Booking.findByIdAndDelete(id);
    if (!booking) {
      return NextResponse.json({ message: "Booking was not found." }, { status: 404 });
    }

    await User.findByIdAndUpdate(booking.userId, { $pull: { bookings: booking._id } });
    await BookingNight.deleteMany({ booking: booking._id });
    return NextResponse.json({ message: "Booking deleted." });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not delete booking." }, { status: 500 });
  }
}

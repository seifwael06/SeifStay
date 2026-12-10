import { randomUUID } from "crypto";
import Booking from "@/models/Booking";
import BookingNight from "@/models/BookingNight";

function daysInRange(start, end) {
  const days = [];
  const cursor = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate()));
  while (cursor < end) {
    days.push(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
    if (days.length > 366) throw new Error("A reservation cannot exceed 366 nights.");
  }
  return days;
}

export async function allocateNights(roomId, start, end, excludeBookingId = null) {
  await BookingNight.init();
  const days = daysInRange(start, end);
  if (!days.length) throw new Error("Select at least one night.");
  const existing = excludeBookingId
    ? await BookingNight.find({ booking: excludeBookingId, roomId, day: { $in: days } }).select("day").lean()
    : [];
  const retained = new Set(existing.map((item) => item.day));
  const allocationId = randomUUID();
  try {
    for (const day of days.filter((value) => !retained.has(value))) {
      await BookingNight.create({ roomId, day, allocationId });
    }
    const overlap = await Booking.findOne({
      roomId,
      ...(excludeBookingId ? { _id: { $ne: excludeBookingId } } : {}),
      status: { $ne: "cancelled" },
      checkInDate: { $lt: end },
      checkOutDate: { $gt: start }
    }).lean();
    if (overlap) {
      const error = new Error("Selected room is not available for these dates.");
      error.code = "BOOKING_CONFLICT";
      throw error;
    }
    return { allocationId, days };
  } catch (error) {
    await BookingNight.deleteMany({ allocationId });
    if (error.code === 11000) error.code = "BOOKING_CONFLICT";
    throw error;
  }
}

export async function finishAllocation(allocation, bookingId, roomId) {
  await BookingNight.updateMany({ allocationId: allocation.allocationId }, { $set: { booking: bookingId } });
  await BookingNight.deleteMany({ booking: bookingId, roomId, day: { $nin: allocation.days } });
}

export async function releaseAllocation(allocationId) {
  if (allocationId) await BookingNight.deleteMany({ allocationId });
}

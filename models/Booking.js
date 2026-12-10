import mongoose from "mongoose";

const BookingSchema = new mongoose.Schema(
  {
    bookingId: { type: String, required: true, unique: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    roomName: { type: String, required: true },
    checkInDate: { type: Date, required: true },
    checkOutDate: { type: Date, required: true },
    guests: { type: Number, default: 1 },
    status: {
      type: String,
      enum: ["reserved", "checked-in", "checked-out", "cancelled"],
      default: "reserved"
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "deposit", "paid", "refunded"],
      default: "pending"
    },
    paymentType: {
      type: String,
      enum: ["deposit", "full", "arrival"],
      default: "deposit"
    },
    depositAmount: { type: Number, default: 0, min: 0 },
    amountPaid: { type: Number, default: 0, min: 0 },
    totalPrice: { type: Number, required: true, min: 0 },
    qrToken: String,
    notes: String,
    reference: String,
    guest: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    room: { type: mongoose.Schema.Types.ObjectId, ref: "Room" },
    checkIn: Date,
    checkOut: Date
  },
  { timestamps: true }
);

BookingSchema.index({ userId: 1, createdAt: -1 });
BookingSchema.index({ roomId: 1, checkInDate: 1, checkOutDate: 1 });

export default mongoose.models.Booking || mongoose.model("Booking", BookingSchema);

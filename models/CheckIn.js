import mongoose from "mongoose";

const CheckInSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    bookingId: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
    status: { type: String, enum: ["validated", "rejected"], default: "validated" },
    scannedAt: { type: Date, default: Date.now },
    notes: String
  },
  { timestamps: true }
);

CheckInSchema.index({ booking: 1, scannedAt: -1 });

export default mongoose.models.CheckIn || mongoose.model("CheckIn", CheckInSchema);

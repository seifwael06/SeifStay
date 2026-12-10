import mongoose from "mongoose";

// Each room/night is allocated at most once across all application instances.
const BookingNightSchema = new mongoose.Schema({
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: "Room", required: true },
  day: { type: String, required: true },
  allocationId: { type: String, required: true },
  booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking" }
});
BookingNightSchema.index({ roomId: 1, day: 1 }, { unique: true });
BookingNightSchema.index({ allocationId: 1 });
BookingNightSchema.index({ booking: 1 });

export default mongoose.models.BookingNight || mongoose.model("BookingNight", BookingNightSchema);

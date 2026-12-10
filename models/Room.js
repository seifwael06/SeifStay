import mongoose from "mongoose";

const RoomSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    category: { type: String, required: true },
    location: { type: String, required: true },
    landmark: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    capacity: { type: Number, default: 2 },
    images: [String],
    amenities: [String],
    availability: { type: Boolean, default: true },
    status: { type: String, enum: ["available", "occupied", "cleaning", "maintenance"], default: "available" },
    type: String,
    rate: Number
  },
  { timestamps: true }
);

export default mongoose.models.Room || mongoose.model("Room", RoomSchema);

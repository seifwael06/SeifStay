import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { allDefaultRooms } from "@/lib/default-rooms";
import { ensureDefaultRooms } from "@/lib/rooms-service";
import { serializeRoom } from "@/lib/serializers";
import Room from "@/models/Room";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await connectToDatabase();
    await ensureDefaultRooms();
    const rooms = await Room.find().sort({ category: 1, name: 1 });
    return NextResponse.json({ rooms: rooms.map(serializeRoom) });
  } catch (error) {
    return NextResponse.json({
      rooms: allDefaultRooms.map((room, index) => ({ ...room, id: room.code || String(index + 1) })),
      offline: true,
      message: "Room catalogue is using offline sample data. Start MongoDB or update MONGODB_URI to enable signup, admin, and bookings."
    });
  }
}

export async function POST(request) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const payload = await request.json();
    const room = await Room.create({
      ...payload,
      rate: payload.price,
      type: payload.category,
      availability: payload.availability ?? true,
      status: payload.status || "available"
    });
    return NextResponse.json({ room: serializeRoom(room) }, { status: 201 });
  } catch (error) {
    const status = error.code === 11000 ? 409 : 500;
    return NextResponse.json({ message: error.message || "Could not create room." }, { status });
  }
}

import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeRoom } from "@/lib/serializers";
import Room from "@/models/Room";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const payload = await request.json();
    const update = { ...payload };
    if (payload.price !== undefined) update.rate = payload.price;
    if (payload.category) update.type = payload.category;

    const { id } = await params;
    const room = await Room.findByIdAndUpdate(
      id,
      { $set: update },
      { new: true, runValidators: true }
    );

    if (!room) {
      return NextResponse.json({ message: "Room was not found." }, { status: 404 });
    }

    return NextResponse.json({ room: serializeRoom(room) });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not update room." }, { status: 500 });
  }
}

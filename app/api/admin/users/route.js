import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeUser } from "@/lib/serializers";
import "@/models/Booking";
import "@/models/Room";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function GET(request) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const users = await User.find().populate({
      path: "bookings",
      options: { sort: { createdAt: -1 } },
      populate: [{ path: "roomId" }]
    }).sort({ createdAt: -1 });

    return NextResponse.json({ users: users.map(serializeUser) });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not load users." }, { status: 500 });
  }
}

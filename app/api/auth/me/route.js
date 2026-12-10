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
    const auth = await requireAuthenticatedUser(request);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const user = await User.findById(auth.user._id).populate({
      path: "bookings",
      options: { sort: { createdAt: -1 } },
      populate: [{ path: "roomId" }, { path: "userId", select: "name email role" }]
    });

    return NextResponse.json({ user: serializeUser(user) });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not load profile." }, { status: 500 });
  }
}

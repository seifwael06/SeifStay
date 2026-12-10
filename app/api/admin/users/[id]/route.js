import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeUser } from "@/lib/serializers";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function PATCH(request, { params }) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request, ["admin"]);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const payload = await request.json();
    const { id } = await params;
    const user = await User.findByIdAndUpdate(
      id,
      { $set: { disabled: Boolean(payload.disabled) } },
      { new: true }
    );

    if (!user) {
      return NextResponse.json({ message: "User was not found." }, { status: 404 });
    }

    return NextResponse.json({ user: serializeUser(user) });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not update user." }, { status: 500 });
  }
}

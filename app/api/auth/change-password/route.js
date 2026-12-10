import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { validatePassword } from "@/lib/validation";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function PATCH(request) {
  try {
    await connectToDatabase();
    const auth = await requireAuthenticatedUser(request);
    if (!auth.ok) {
      return NextResponse.json({ message: auth.message }, { status: auth.status });
    }

    const { currentPassword, newPassword } = await request.json();
    const user = await User.findById(auth.user._id).select("+passwordHash");
    const matches = await bcrypt.compare(String(currentPassword || ""), user.passwordHash);

    if (!matches) {
      return NextResponse.json({ message: "Current password does not match." }, { status: 400 });
    }

    if (!validatePassword(newPassword)) {
      return NextResponse.json({ message: "New password must be at least 8 characters and include a letter and a number." }, { status: 400 });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 12);
    await user.save();

    return NextResponse.json({ message: "Password changed successfully." });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Could not change password." }, { status: 500 });
  }
}

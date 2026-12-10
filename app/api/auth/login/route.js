import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { signToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeUser } from "@/lib/serializers";
import { normalizeEmail, validateEmail } from "@/lib/validation";
import User from "@/models/User";
import "@/models/Booking";
import "@/models/Room";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    await connectToDatabase();
    const { email, password } = await request.json();
    const normalizedEmail = normalizeEmail(email);

    if (!validateEmail(normalizedEmail) || !password) {
      return NextResponse.json({ message: "Enter a valid email and password." }, { status: 400 });
    }

    const user = await User.findOne({ email: normalizedEmail }).select("+passwordHash");
    if (!user) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    if (user.disabled) {
      return NextResponse.json({ message: "This account has been disabled." }, { status: 403 });
    }

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    await user.populate({ path: "bookings", options: { sort: { createdAt: -1 } }, populate: [{ path: "roomId" }, { path: "userId", select: "name email role" }] });
    const token = signToken(user);
    return NextResponse.json({ token, user: serializeUser(user) });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Login failed." }, { status: 500 });
  }
}

import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { signToken } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { serializeUser } from "@/lib/serializers";
import { normalizeEmail, validateEmail, validatePassword } from "@/lib/validation";
import User from "@/models/User";

export const dynamic = "force-dynamic";

export async function POST(request) {
  try {
    await connectToDatabase();
    const { name, email, password, phone } = await request.json();
    const normalizedEmail = normalizeEmail(email);

    if (!String(name || "").trim() || String(name).trim().length < 2) {
      return NextResponse.json({ message: "Name must be at least 2 characters." }, { status: 400 });
    }

    if (!validateEmail(normalizedEmail)) {
      return NextResponse.json({ message: "Enter a valid email address." }, { status: 400 });
    }

    if (!validatePassword(password)) {
      return NextResponse.json({ message: "Password must be at least 8 characters and include a letter and a number." }, { status: 400 });
    }

    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json({ message: "An account already exists with this email." }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const adminEmails = String(process.env.ADMIN_EMAILS || "admin@seifstay.com")
      .split(",")
      .map((value) => normalizeEmail(value))
      .filter(Boolean);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
      phone: phone ? String(phone).trim() : "",
      role: adminEmails.includes(normalizedEmail) ? "admin" : "guest"
    });

    const token = signToken(user);
    return NextResponse.json({ token, user: serializeUser(user) }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: error.message || "Registration failed." }, { status: 500 });
  }
}

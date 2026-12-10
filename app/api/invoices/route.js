import { NextResponse } from "next/server";
import { requireAuthenticatedUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import Booking from "@/models/Booking";
import Invoice from "@/models/Invoice";
import "@/models/Room";
import "@/models/User";

export const dynamic = "force-dynamic";

export async function GET(request) {
  await connectToDatabase();
  const auth = await requireAuthenticatedUser(request, ["admin"]);
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const invoices = await Invoice.find().populate({
    path: "booking",
    populate: [{ path: "userId", select: "name email" }, { path: "roomId", select: "name code price" }]
  });

  return NextResponse.json({ invoices });
}

export async function POST(request) {
  await connectToDatabase();
  const auth = await requireAuthenticatedUser(request, ["admin"]);
  if (!auth.ok) {
    return NextResponse.json({ message: auth.message }, { status: auth.status });
  }

  const { bookingId, lineItems = [], tax = 0 } = await request.json();
  const booking = await Booking.findById(bookingId);

  if (!booking) {
    return NextResponse.json({ message: "Booking was not found." }, { status: 404 });
  }

  const subtotal = lineItems.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const total = subtotal + tax;

  const invoice = await Invoice.create({
    booking: booking._id,
    number: `INV-${Date.now().toString().slice(-6)}`,
    lineItems,
    tax,
    total,
    status: "pending"
  });

  return NextResponse.json({ invoice }, { status: 201 });
}

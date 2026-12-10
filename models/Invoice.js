import mongoose from "mongoose";

const InvoiceSchema = new mongoose.Schema(
  {
    booking: { type: mongoose.Schema.Types.ObjectId, ref: "Booking", required: true },
    number: { type: String, required: true, unique: true },
    lineItems: [
      {
        label: String,
        quantity: Number,
        unitPrice: Number
      }
    ],
    tax: { type: Number, default: 0 },
    total: { type: Number, required: true },
    status: { type: String, enum: ["draft", "pending", "paid", "void"], default: "pending" }
  },
  { timestamps: true }
);

export default mongoose.models.Invoice || mongoose.model("Invoice", InvoiceSchema);

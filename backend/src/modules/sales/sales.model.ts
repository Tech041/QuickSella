import { model, Schema } from "mongoose";
import type { ISale, ISaleItem, ISalePayment } from "./sales.types";

const saleItemSchema = new Schema<ISaleItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    unitPrice: { type: Number, required: true, min: 0 },
    subtotal: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const salePaymentSchema = new Schema<ISalePayment>(
  {
    amount: { type: Number, required: true, min: 0 },
    method: {
      type: String,
      enum: ["cash", "bank_transfer", "card"],
      required: true,
    },
    paidAt: { type: Date, required: true },
  },
  { _id: false },
);

const saleSchema = new Schema<ISale>(
  {
    customerName: { type: String, required: true, trim: true },
    customerPhone: { type: String, default: "" },
    items: { type: [saleItemSchema], required: true },
    payments: { type: [salePaymentSchema], default: [] },
    total: { type: Number, required: true, min: 0 },
    amountPaid: { type: Number, required: true, min: 0 },
    outstandingBalance: { type: Number, required: true, min: 0 },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Partially Paid", "Unpaid"],
      required: true,
    },
    paidAt: { type: Date },
  },
  { timestamps: true },
);

export const Sale = model<ISale>("Sale", saleSchema);

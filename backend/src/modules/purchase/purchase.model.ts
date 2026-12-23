import { model, Schema } from "mongoose";
import type { IPurchase, IPurchaseItem } from "./purchase.types";

const purchaseItemSchema = new Schema<IPurchaseItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: { type: String, required: true },
    brand: { type: String, required: true },
    strength: { type: String, default: "" },
    quantity: { type: Number, required: true, min: 1 },
    costPrice: { type: Number, required: true, min: 0 },
    total: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const purchaseSchema = new Schema<IPurchase>(
  {
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },
    supplierName: { type: String, required: true },
    invoiceNumber: { type: String, required: true, trim: true },
    purchaseDate: { type: Date, required: true },
    paymentStatus: {
      type: String,
      enum: ["Paid", "Unpaid", "Partially Paid"],
      required: true,
    },
    items: { type: [purchaseItemSchema], required: true },
    totalCost: { type: Number, required: true, min: 0 },
  },
  { timestamps: true },
);

export const Purchase = model<IPurchase>("Purchase", purchaseSchema);

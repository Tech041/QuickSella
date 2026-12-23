import { model, Schema } from "mongoose";
import type { ISupplier } from "./supplier.types";

const supplierSchema = new Schema<ISupplier>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    address: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export const Supplier = model<ISupplier>("Supplier", supplierSchema);

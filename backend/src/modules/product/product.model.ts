import { model, Schema } from "mongoose";
import { IProduct } from "./product.types";

const productSchema = new Schema<IProduct>({
  category: { type: String, required: true, trim: true },
  generic: { type: String, required: true, trim: true },
  brand: { type: String, required: true, trim: true },
  strength: { type: String, required: true, trim: true },
  form: { type: String, required: true, trim: true },
  purchasePrice: { type: Number, required: true, min: 0 },
  sellingPrice: { type: Number, required: true, min: 0 },
  expiryDate: { type: Date, required: true },
  quantity: {
    type: Number,
    default: 0,
    min: 0,
    validate: {
      validator: Number.isInteger,
      message: "Quantity must be a whole number.",
    },
  },
});

export const Product = model<IProduct>("Product", productSchema);

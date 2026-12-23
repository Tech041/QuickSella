import { z } from "zod";

export const productSchema = z.object({
  name: z.string().trim().min(1, "Medicine name is required."),
  category: z.string().trim().min(1, "Category is required."),
  brand: z.string().trim().min(1, "Brand is required."),
  strength: z.string().trim().min(1, "Strength is required."),
  type: z.string().trim().min(1, "Dosage form is required."),
  purchasePrice: z.number().finite().min(0, "Enter a valid purchase price."),
  sellingPrice: z.number().finite().min(0, "Enter a valid selling price."),
  expiryDate: z.iso.date("Enter a valid expiry date."),
  quantity: z.number().int().min(0, "Quantity cannot be negative."),
});
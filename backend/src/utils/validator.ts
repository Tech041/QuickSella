import { z } from "zod";
import type { NextFunction, Request, Response } from "express";

export const loginSchema = z.object({
  email: z.email().trim().min(2),
  password: z.string().min(8),
});

export const registerSchema = z.object({
  username: z.string().trim().min(2),
  email: z.email().trim().min(2),
  password: z.string().min(8),
});

export const updateAdminSchema = z.object({
  email: z.email().trim().min(2),
  password: z.string().min(8),
});

const productFields = {
  category: z.string().trim().min(1),
  generic: z.string().trim().min(1),
  brand: z.string().trim().min(1),
  strength: z.string().trim().min(1),
  form: z.string().trim().min(1),
  purchasePrice: z.number().min(0),
  sellingPrice: z.number().min(0),
  expiryDate: z.iso
    .date()
    .transform((date) => new Date(`${date}T00:00:00.000Z`)),
  quantity: z.number().int().min(0),
};

export const createProductSchema = z.object(productFields);
export const updateProductSchema = z
  .object(productFields)
  .partial()
  .refine((product) => Object.keys(product).length > 0, {
    message: "At least one product field must be provided.",
  });
export const adjustProductStockSchema = z.object({
  action: z.enum(["add", "remove"]),
  quantity: z.number().int().positive(),
});
export const createSaleSchema = z.object({
  customerName: z.string().trim().min(1).max(200),
  customerPhone: z.string().trim().max(30).optional().default(""),
  paymentMethod: z.enum(["cash", "bank_transfer", "card"]).optional(),
  items: z
    .array(
      z.object({
        productId: z.string().regex(/^[\da-f]{24}$/i, "Invalid product ID."),
        quantity: z.number().int().positive(),
      }),
    )
    .min(1),
  amountPaid: z.number().finite().min(0),
});
export const settleSaleSchema = z.object({
  paymentMethod: z.enum(["cash", "bank_transfer", "card"]),
});
export const recordSalePaymentSchema = z.object({
  amount: z.number().finite().positive(),
  paymentMethod: z.enum(["cash", "bank_transfer", "card"]),
});

const supplierFields = {
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().min(1).max(40),
  email: z
    .union([z.email().trim().max(254), z.literal("")])
    .optional()
    .default(""),
  address: z.string().trim().min(1).max(500),
};
export const createSupplierSchema = z.object(supplierFields);
export const updateSupplierSchema = z
  .object(supplierFields)
  .partial()
  .refine((supplier) => Object.keys(supplier).length > 0, {
    message: "At least one supplier field must be provided.",
  });

export const purchasePaymentStatusSchema = z.object({
  paymentStatus: z.enum(["Paid", "Unpaid", "Partially Paid"]),
});
export const createPurchaseSchema = z.object({
  supplierId: z.string().regex(/^[\da-f]{24}$/i, "Invalid supplier ID."),
  invoiceNumber: z.string().trim().min(1).max(100),
  purchaseDate: z.iso.date().transform((date) => new Date(`${date}T00:00:00.000Z`)),
  paymentStatus: z.enum(["Paid", "Unpaid", "Partially Paid"]),
  items: z
    .array(
      z.object({
        productId: z.string().regex(/^[\da-f]{24}$/i, "Invalid product ID."),
        quantity: z.number().int().positive(),
        costPrice: z.number().finite().min(0),
      }),
    )
    .min(1),
});

export const expenseCategories = [
  "Electricity",
  "Rent",
  "Salaries",
  "Fuel",
  "Repairs",
  "Cleaning",
  "Internet",
  "Other",
] as const;
export const createExpenseSchema = z.object({
  category: z.enum(expenseCategories),
  amount: z.number().finite().positive(),
  date: z.iso.date().transform((date) => new Date(`${date}T00:00:00.000Z`)),
  description: z.string().trim().max(500).optional().default(""),
});
export const updateSettingsSchema = z.object({
  name: z.string().trim().min(1).max(200),
  phone: z.string().trim().min(1).max(40),
  address: z.string().trim().min(1).max(500),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type AdjustProductStockInput = z.infer<
  typeof adjustProductStockSchema
>;
export type CreateSaleInput = z.infer<typeof createSaleSchema>;
export type SettleSaleInput = z.infer<typeof settleSaleSchema>;
export type RecordSalePaymentInput = z.infer<
  typeof recordSalePaymentSchema
>;
export type CreateSupplierInput = z.infer<typeof createSupplierSchema>;
export type UpdateSupplierInput = z.infer<typeof updateSupplierSchema>;
export type CreatePurchaseInput = z.infer<typeof createPurchaseSchema>;
export type PurchasePaymentStatusInput = z.infer<
  typeof purchasePaymentStatusSchema
>;
export type CreateExpenseInput = z.infer<typeof createExpenseSchema>;
export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;

export function validateBody(schema: z.ZodType) {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid request details.",
        errors: result.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    req.body = result.data;
    return next();
  };
}

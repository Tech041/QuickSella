import type { Types } from "mongoose";

export type PurchasePaymentStatus = "Paid" | "Unpaid" | "Partially Paid";

export interface IPurchaseItem {
  productId: Types.ObjectId;
  name: string;
  brand: string;
  strength: string;
  quantity: number;
  costPrice: number;
  total: number;
}

export interface IPurchase {
  supplierId: Types.ObjectId;
  supplierName: string;
  invoiceNumber: string;
  purchaseDate: Date;
  paymentStatus: PurchasePaymentStatus;
  items: IPurchaseItem[];
  totalCost: number;
}

export type NewPurchase = IPurchase;

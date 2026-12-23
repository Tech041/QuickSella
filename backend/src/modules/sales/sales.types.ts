import type { Types } from "mongoose";

export type SalePaymentStatus = "Paid" | "Partially Paid" | "Unpaid";
export type SalePaymentMethod = "cash" | "bank_transfer" | "card";

export interface ISalePayment {
  amount: number;
  method: SalePaymentMethod;
  paidAt: Date;
}

export interface ISaleItem {
  productId: Types.ObjectId;
  name: string;
  brand: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

export interface ISale {
  customerName: string;
  customerPhone: string;
  items: ISaleItem[];
  payments: ISalePayment[];
  total: number;
  amountPaid: number;
  outstandingBalance: number;
  paymentStatus: SalePaymentStatus;
  paidAt?: Date;
}

export type NewSale = Omit<ISale, "paidAt">;

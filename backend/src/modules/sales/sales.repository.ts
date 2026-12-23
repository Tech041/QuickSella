import { Sale } from "./sales.model";
import type { NewSale, SalePaymentMethod } from "./sales.types";

export function createSale(input: NewSale) {
  return Sale.create(input);
}

export function listSales() {
  return Sale.find().sort({ createdAt: -1 }).lean();
}

export function findSaleById(id: string) {
  return Sale.findById(id).lean();
}

export function recordSalePaymentById(
  id: string,
  outstandingBalance: number,
  amount: number,
  paymentMethod: SalePaymentMethod,
  newBalance: number,
  paymentStatus: "Paid" | "Partially Paid",
) {
  const paidAt = new Date();
  const setFields: {
    paymentStatus: "Paid" | "Partially Paid";
    paidAt?: Date;
  } = { paymentStatus };
  if (newBalance === 0) {
    setFields.paidAt = paidAt;
  }

  return Sale.findOneAndUpdate(
    { _id: id, outstandingBalance },
    {
      $inc: {
        amountPaid: amount,
        outstandingBalance: -amount,
      },
      $push: {
        payments: {
          amount,
          method: paymentMethod,
          paidAt,
        },
      },
      $set: setFields,
    },
    { new: true, runValidators: true },
  ).lean();
}

export function deleteSaleById(id: string) {
  return Sale.findByIdAndDelete(id).lean();
}

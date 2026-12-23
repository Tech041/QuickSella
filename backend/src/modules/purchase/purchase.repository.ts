import type { PurchasePaymentStatusInput } from "../../utils/validator";
import { Purchase } from "./purchase.model";
import type { NewPurchase } from "./purchase.types";

export function createPurchase(input: NewPurchase) {
  return Purchase.create(input);
}

export function listPurchases() {
  return Purchase.find().sort({ purchaseDate: -1, createdAt: -1 }).lean();
}

export function updatePurchasePaymentStatusById(
  id: string,
  input: PurchasePaymentStatusInput,
) {
  return Purchase.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true },
  ).lean();
}


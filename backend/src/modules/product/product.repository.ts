import {
  AdjustProductStockInput,
  CreateProductInput,
  UpdateProductInput,
} from "../../utils/validator";
import { Product } from "./product.model";
import type { InventoryMetrics } from "./product.types";

export function createProduct(input: CreateProductInput) {
  return Product.create(input);
}

export function listProducts() {
  return Product.find().sort({ category: 1, generic: 1, brand: 1 }).lean();
}

export function listInStockProductsForExpiry() {
  return Product.find({ quantity: { $gt: 0 } })
    .sort({ expiryDate: 1, generic: 1, brand: 1 })
    .lean();
}

export async function getInventoryMetrics(): Promise<InventoryMetrics> {
  const [metrics] = await Product.aggregate<InventoryMetrics>([
    {
      $project: {
        quantity: { $ifNull: ["$quantity", 0] },
      },
    },
    {
      $group: {
        _id: null,
        totalItems: { $sum: 1 },
        totalUnits: { $sum: "$quantity" },
        lowStock: {
          $sum: {
            $cond: [
              {
                $and: [
                  { $gt: ["$quantity", 0] },
                  { $lte: ["$quantity", 10] },
                ],
              },
              1,
              0,
            ],
          },
        },
        outOfStock: {
          $sum: {
            $cond: [{ $eq: ["$quantity", 0] }, 1, 0],
          },
        },
      },
    },
  ]);

  return {
    totalItems: metrics?.totalItems ?? 0,
    totalUnits: metrics?.totalUnits ?? 0,
    lowStock: metrics?.lowStock ?? 0,
    outOfStock: metrics?.outOfStock ?? 0,
  };
}

export function adjustProductStockById(
  id: string,
  input: AdjustProductStockInput,
) {
  const filter =
    input.action === "remove"
      ? { _id: id, quantity: { $gte: input.quantity } }
      : { _id: id };
  const amount = input.action === "add" ? input.quantity : -input.quantity;

  return Product.findOneAndUpdate(
    filter,
    { $inc: { quantity: amount } },
    { new: true, runValidators: true },
  ).lean();
}

export function productExists(id: string) {
  return Product.exists({ _id: id });
}

export function findProductsByIds(ids: string[]) {
  return Product.find({ _id: { $in: ids } }).lean();
}

export function decrementProductStock(id: string, quantity: number) {
  return Product.updateOne(
    { _id: id, quantity: { $gte: quantity } },
    { $inc: { quantity: -quantity } },
  );
}

export function incrementProductStock(id: string, quantity: number) {
  return Product.updateOne(
    { _id: id },
    { $inc: { quantity } },
    { runValidators: true },
  );
}

export function restoreProductStock(id: string, quantity: number) {
  return Product.updateOne({ _id: id }, { $inc: { quantity } });
}

export function updateProductById(id: string, input: UpdateProductInput) {
  return Product.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true },
  ).lean();
}

export function deleteProductById(id: string) {
  return Product.findByIdAndDelete(id).lean();
}

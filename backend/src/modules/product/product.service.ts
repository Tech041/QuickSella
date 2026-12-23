import { Types } from "mongoose";
import ErrorHandler from "../../common/errorHandler";
import {
  adjustProductStockById,
  createProduct,
  deleteProductById,
  getInventoryMetrics,
  listInStockProductsForExpiry,
  listProducts,
  productExists,
  updateProductById,
} from "./product.repository";
import {
  AdjustProductStockInput,
  CreateProductInput,
  UpdateProductInput,
} from "../../utils/validator";
import type { ExpiryReportItem, ExpiryReportMetrics } from "./product.types";

function assertValidProductId(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new ErrorHandler(400, "Invalid product ID.");
  }
}

export async function createProductService(input: CreateProductInput) {
  return createProduct(input);
}

export async function listProductsService() {
  return listProducts();
}

export async function getInventoryMetricsService() {
  return getInventoryMetrics();
}

export async function getExpiryReportService() {
  const products = await listInStockProductsForExpiry();
  const today = new Date();
  const todayUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate(),
  );
  const millisecondsPerDay = 24 * 60 * 60 * 1000;

  const items: ExpiryReportItem[] = products.map((product) => {
    const expiryDate = product.expiryDate
      ? new Date(product.expiryDate)
      : null;
    const expiryUtc = expiryDate
      ? Date.UTC(
          expiryDate.getUTCFullYear(),
          expiryDate.getUTCMonth(),
          expiryDate.getUTCDate(),
        )
      : null;
    const daysLeft =
      expiryUtc === null
        ? null
        : Math.ceil((expiryUtc - todayUtc) / millisecondsPerDay);
    const status =
      daysLeft === null
        ? "No expiry date"
        : daysLeft < 0
          ? "Expired"
          : daysLeft <= 30
            ? "Expiring Soon"
            : "Safe";

    return {
      id: product._id.toString(),
      name: product.generic,
      brand: product.brand || "No brand",
      strength: product.strength,
      quantity: product.quantity,
      expiryDate: expiryDate?.toISOString() ?? null,
      daysLeft,
      status,
    };
  });

  const metrics: ExpiryReportMetrics = {
    expired: items.filter((item) => item.status === "Expired").length,
    expiringSoon: items.filter((item) => item.status === "Expiring Soon").length,
    safe: items.filter((item) => item.status === "Safe").length,
  };

  return { items, metrics };
}

export async function adjustProductStockService(
  id: string,
  input: AdjustProductStockInput,
) {
  assertValidProductId(id);
  const product = await adjustProductStockById(id, input);
  if (product) {
    return product;
  }

  if (!(await productExists(id))) {
    throw new ErrorHandler(404, "Product not found.");
  }

  throw new ErrorHandler(409, "Insufficient stock for this adjustment.");
}

export async function updateProductService(
  id: string,
  input: UpdateProductInput,
) {
  assertValidProductId(id);
  const product = await updateProductById(id, input);
  if (!product) {
    throw new ErrorHandler(404, "Product not found.");
  }
  return product;
}

export async function deleteProductService(id: string) {
  assertValidProductId(id);
  const product = await deleteProductById(id);
  if (!product) {
    throw new ErrorHandler(404, "Product not found.");
  }
  return product;
}

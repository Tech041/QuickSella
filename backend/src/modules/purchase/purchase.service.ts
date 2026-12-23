import { Types } from "mongoose";
import ErrorHandler from "../../common/errorHandler";
import {
  decrementProductStock,
  findProductsByIds,
  incrementProductStock,
} from "../product/product.repository";
import { findSupplierById } from "../supplier/supplier.repository";
import type {
  CreatePurchaseInput,
  PurchasePaymentStatusInput,
} from "../../utils/validator";
import {
  createPurchase,
  listPurchases,
  updatePurchasePaymentStatusById,
} from "./purchase.repository";
import type { NewPurchase } from "./purchase.types";

function assertValidPurchaseId(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new ErrorHandler(400, "Invalid purchase ID.");
  }
}

function roundCurrency(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export async function listPurchasesService() {
  return listPurchases();
}

export async function createPurchaseService(input: CreatePurchaseInput) {
  const supplier = await findSupplierById(input.supplierId);
  if (!supplier) {
    throw new ErrorHandler(404, "Supplier not found.");
  }

  const quantitiesByProduct = new Map<string, number>();
  for (const item of input.items) {
    const productId = item.productId.toLowerCase();
    quantitiesByProduct.set(
      productId,
      (quantitiesByProduct.get(productId) ?? 0) + item.quantity,
    );
  }

  const productIds = [...quantitiesByProduct.keys()];
  const products = await findProductsByIds(productIds);
  const productsById = new Map(
    products.map((product) => [product._id.toString(), product] as const),
  );
  if (productsById.size !== productIds.length) {
    throw new ErrorHandler(404, "One or more products were not found.");
  }

  const items = input.items.map((item) => {
    const product = productsById.get(item.productId.toLowerCase());
    if (!product) {
      throw new ErrorHandler(404, "One or more products were not found.");
    }

    const costPrice = roundCurrency(item.costPrice);
    return {
      productId: product._id,
      name: product.generic,
      brand: product.brand || "No brand",
      strength: product.strength || "",
      quantity: item.quantity,
      costPrice,
      total: roundCurrency(costPrice * item.quantity),
    };
  });

  const purchaseInput: NewPurchase = {
    supplierId: supplier._id,
    supplierName: supplier.name,
    invoiceNumber: input.invoiceNumber,
    purchaseDate: input.purchaseDate,
    paymentStatus: input.paymentStatus,
    items,
    totalCost: roundCurrency(items.reduce((sum, item) => sum + item.total, 0)),
  };
  const updatedProducts: Array<{ id: string; quantity: number }> = [];

  try {
    for (const [id, quantity] of quantitiesByProduct) {
      const result = await incrementProductStock(id, quantity);
      if (result.modifiedCount !== 1) {
        throw new ErrorHandler(404, "A selected product no longer exists.");
      }
      updatedProducts.push({ id, quantity });
    }

    return await createPurchase(purchaseInput);
  } catch (error) {
    let rollbackError: unknown;
    for (const item of updatedProducts) {
      try {
        const result = await decrementProductStock(item.id, item.quantity);
        if (result.modifiedCount !== 1) {
          throw new Error("The affected product stock could not be restored.");
        }
      } catch (restoreError) {
        rollbackError ??= restoreError;
      }
    }
    if (rollbackError) {
      console.error(
        "[purchases] Inventory rollback failed after purchase error.",
        rollbackError,
      );
      throw new ErrorHandler(
        500,
        "Purchase failed and inventory could not be fully restored.",
      );
    }
    throw error;
  }
}

export async function updatePurchasePaymentStatusService(
  id: string,
  input: PurchasePaymentStatusInput,
) {
  assertValidPurchaseId(id);
  const purchase = await updatePurchasePaymentStatusById(id, input);
  if (!purchase) {
    throw new ErrorHandler(404, "Purchase not found.");
  }
  return purchase;
}

import { Types } from "mongoose";
import ErrorHandler from "../../common/errorHandler";
import {
  decrementProductStock,
  findProductsByIds,
  restoreProductStock,
} from "../product/product.repository";
import type {
  CreateSaleInput,
  RecordSalePaymentInput,
  SettleSaleInput,
} from "../../utils/validator";
import type { SalePaymentStatus } from "./sales.types";
import {
  createSale,
  deleteSaleById,
  findSaleById,
  listSales,
  recordSalePaymentById,
} from "./sales.repository";

function assertValidSaleId(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new ErrorHandler(400, "Invalid sale ID.");
  }
}

function roundCurrency(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export async function listSalesService() {
  return listSales();
}

export async function createSaleService(input: CreateSaleInput) {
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

  const items = productIds.map((productId) => {
    const product = productsById.get(productId);
    const quantity = quantitiesByProduct.get(productId);
    if (!product || quantity === undefined) {
      throw new ErrorHandler(404, "One or more products were not found.");
    }
    if (quantity > product.quantity) {
      throw new ErrorHandler(
        409,
        `Not enough stock available for ${product.generic}.`,
      );
    }

    const unitPrice = roundCurrency(product.sellingPrice);
    return {
      productId: product._id,
      name: product.generic,
      brand: product.brand || "No brand",
      quantity,
      unitPrice,
      subtotal: roundCurrency(unitPrice * quantity),
    };
  });

  const total = roundCurrency(
    items.reduce((sum, item) => sum + item.subtotal, 0),
  );
  const amountPaid = roundCurrency(input.amountPaid);
  if (amountPaid > total) {
    throw new ErrorHandler(400, "Amount paid cannot exceed the sale total.");
  }

  const outstandingBalance = roundCurrency(total - amountPaid);
  if (amountPaid > 0 && !input.paymentMethod) {
    throw new ErrorHandler(400, "A payment method is required.");
  }
  if (outstandingBalance > 0 && !input.customerPhone.trim()) {
    throw new ErrorHandler(
      400,
      "A customer phone number is required when a balance is owed.",
    );
  }

  const paymentStatus: SalePaymentStatus =
    outstandingBalance === 0
      ? "Paid"
      : amountPaid > 0
        ? "Partially Paid"
        : "Unpaid";
  const payments =
    amountPaid > 0 && input.paymentMethod
      ? [
          {
            amount: amountPaid,
            method: input.paymentMethod,
            paidAt: new Date(),
          },
        ]
      : [];
  const saleInput = {
    customerName: input.customerName.trim(),
    customerPhone: outstandingBalance > 0 ? input.customerPhone.trim() : "",
    items,
    payments,
    total,
    amountPaid,
    outstandingBalance,
    paymentStatus,
  };
  const decremented: Array<{ id: string; quantity: number }> = [];

  try {
    for (const [id, quantity] of quantitiesByProduct) {
      const result = await decrementProductStock(id, quantity);
      if (result.modifiedCount !== 1) {
        const product = productsById.get(id);
        throw new ErrorHandler(
          409,
          `Not enough stock available for ${product?.generic ?? "a selected product"}.`,
        );
      }
      decremented.push({ id, quantity });
    }

    return await createSale(saleInput);
  } catch (error) {
    let rollbackError: unknown;
    for (const item of decremented) {
      try {
        const result = await restoreProductStock(item.id, item.quantity);
        if (result.modifiedCount !== 1) {
          throw new Error("The affected product could not be restored.");
        }
      } catch (restoreError) {
        rollbackError ??= restoreError;
      }
    }
    if (rollbackError) {
      console.error(
        "[sales] Inventory rollback failed after sale error.",
        rollbackError,
      );
      throw new ErrorHandler(
        500,
        "Sale failed and inventory could not be fully restored.",
      );
    }
    throw error;
  }
}

async function applySalePayment(
  id: string,
  outstandingBalance: number,
  input: RecordSalePaymentInput,
) {
  if (outstandingBalance <= 0) {
    throw new ErrorHandler(409, "Sale is already fully paid.");
  }
  const amount = roundCurrency(input.amount);
  if (amount <= 0) {
    throw new ErrorHandler(400, "Payment must be at least one cent.");
  }
  if (amount > outstandingBalance) {
    throw new ErrorHandler(
      400,
      "Payment cannot exceed the outstanding balance.",
    );
  }
  const newBalance = roundCurrency(outstandingBalance - amount);
  const paymentStatus = newBalance === 0 ? "Paid" : "Partially Paid";
  const updatedSale = await recordSalePaymentById(
    id,
    outstandingBalance,
    amount,
    input.paymentMethod,
    newBalance,
    paymentStatus,
  );
  if (updatedSale) {
    return updatedSale;
  }

  const currentSale = await findSaleById(id);
  if (!currentSale) {
    throw new ErrorHandler(404, "Sale not found.");
  }
  throw new ErrorHandler(409, "The sale balance changed. Refresh and try again.");
}

export async function recordSalePaymentService(
  id: string,
  input: RecordSalePaymentInput,
) {
  assertValidSaleId(id);
  const sale = await findSaleById(id);
  if (!sale) {
    throw new ErrorHandler(404, "Sale not found.");
  }
  return applySalePayment(id, sale.outstandingBalance, input);
}

export async function markSaleAsPaidService(
  id: string,
  input: SettleSaleInput,
) {
  assertValidSaleId(id);
  const sale = await findSaleById(id);
  if (!sale) {
    throw new ErrorHandler(404, "Sale not found.");
  }
  return applySalePayment(
    id,
    sale.outstandingBalance,
    {
      amount: sale.outstandingBalance,
      paymentMethod: input.paymentMethod,
    },
  );
}

export async function deleteSaleService(id: string) {
  assertValidSaleId(id);
  const sale = await deleteSaleById(id);
  if (!sale) {
    throw new ErrorHandler(404, "Sale not found.");
  }
  return sale;
}

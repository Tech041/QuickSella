import { Types } from "mongoose";
import ErrorHandler from "../../common/errorHandler";
import type {
  CreateSupplierInput,
  UpdateSupplierInput,
} from "../../utils/validator";
import {
  createSupplier,
  deleteSupplierById,
  listSuppliers,
  updateSupplierById,
} from "./supplier.repository";

function assertValidSupplierId(id: string) {
  if (!Types.ObjectId.isValid(id)) {
    throw new ErrorHandler(400, "Invalid supplier ID.");
  }
}

export async function createSupplierService(input: CreateSupplierInput) {
  return createSupplier(input);
}

export async function listSuppliersService() {
  return listSuppliers();
}

export async function updateSupplierService(
  id: string,
  input: UpdateSupplierInput,
) {
  assertValidSupplierId(id);
  const supplier = await updateSupplierById(id, input);
  if (!supplier) {
    throw new ErrorHandler(404, "Supplier not found.");
  }
  return supplier;
}

export async function deleteSupplierService(id: string) {
  assertValidSupplierId(id);
  const supplier = await deleteSupplierById(id);
  if (!supplier) {
    throw new ErrorHandler(404, "Supplier not found.");
  }
  return supplier;
}

import type {
  CreateSupplierInput,
  UpdateSupplierInput,
} from "../../utils/validator";
import { Supplier } from "./supplier.model";

export function createSupplier(input: CreateSupplierInput) {
  return Supplier.create(input);
}

export function listSuppliers() {
  return Supplier.find().sort({ name: 1 }).lean();
}

export function findSupplierById(id: string) {
  return Supplier.findById(id).lean();
}

export function updateSupplierById(id: string, input: UpdateSupplierInput) {
  return Supplier.findByIdAndUpdate(
    id,
    { $set: input },
    { new: true, runValidators: true },
  ).lean();
}

export function deleteSupplierById(id: string) {
  return Supplier.findByIdAndDelete(id).lean();
}

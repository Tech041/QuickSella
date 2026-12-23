import type { NextFunction, Request, Response } from "express";
import ErrorHandler from "../../common/errorHandler";
import type {
  CreateSupplierInput,
  UpdateSupplierInput,
} from "../../utils/validator";
import {
  createSupplierService,
  deleteSupplierService,
  listSuppliersService,
  updateSupplierService,
} from "./supplier.service";

export const createSupplierController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const supplier = await createSupplierService(
      req.body as CreateSupplierInput,
    );
    return res.status(201).json({
      success: true,
      message: "Supplier created successfully.",
      supplier,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const listSuppliersController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const suppliers = await listSuppliersService();
    return res.status(200).json({ success: true, suppliers });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const updateSupplierController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const supplier = await updateSupplierService(
      String(req.params.id),
      req.body as UpdateSupplierInput,
    );
    return res.status(200).json({
      success: true,
      message: "Supplier updated successfully.",
      supplier,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

export const deleteSupplierController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const supplier = await deleteSupplierService(String(req.params.id));
    return res.status(200).json({
      success: true,
      message: "Supplier deleted successfully.",
      supplier,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(
      new ErrorHandler(
        500,
        error instanceof Error ? error.message : "Internal Server Error",
      ),
    );
  }
};

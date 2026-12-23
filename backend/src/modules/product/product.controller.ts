import type { NextFunction, Request, Response } from "express";
import ErrorHandler from "../../common/errorHandler";
import {
  adjustProductStockService,
  createProductService,
  deleteProductService,
  getExpiryReportService,
  getInventoryMetricsService,
  listProductsService,
  updateProductService,
} from "./product.service";
import {
  AdjustProductStockInput,
  UpdateProductInput,
} from "../../utils/validator";


export const createProductController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const product = await createProductService(req.body);
    return res.status(201).json({
      success: true,
      message: "Product created successfully.",
      product,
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

export const listProductsController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const products = await listProductsService();
    return res.status(200).json({ success: true, products });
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

export const inventoryMetricsController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const metrics = await getInventoryMetricsService();
    return res.status(200).json({ success: true, metrics });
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

export const expiryReportController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const report = await getExpiryReportService();
    return res.status(200).json({ success: true, ...report });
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

export const adjustProductStockController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const product = await adjustProductStockService(
      String(req.params.id),
      req.body as AdjustProductStockInput,
    );
    return res.status(200).json({
      success: true,
      message: "Inventory updated successfully.",
      product,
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

export const updateProductController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const product = await updateProductService(
      String(req.params.id),
      req.body as UpdateProductInput,
    );
    return res.status(200).json({
      success: true,
      message: "Product updated successfully.",
      product,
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

export const deleteProductController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const product = await deleteProductService(String(req.params.id));
    return res.status(200).json({
      success: true,
      message: "Product deleted successfully.",
      product,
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
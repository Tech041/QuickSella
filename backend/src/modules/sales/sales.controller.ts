import type { NextFunction, Request, Response } from "express";
import ErrorHandler from "../../common/errorHandler";
import {
  createSaleService,
  deleteSaleService,
  listSalesService,
  markSaleAsPaidService,
  recordSalePaymentService,
} from "./sales.service";
import type {
  CreateSaleInput,
  RecordSalePaymentInput,
  SettleSaleInput,
} from "../../utils/validator";

export const listSalesController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const sales = await listSalesService();
    return res.status(200).json({ success: true, sales });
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

export const createSaleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const sale = await createSaleService(req.body as CreateSaleInput);
    return res.status(201).json({
      success: true,
      message: "Sale recorded successfully.",
      sale,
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

export const markSaleAsPaidController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const sale = await markSaleAsPaidService(
      String(req.params.id),
      req.body as SettleSaleInput,
    );
    return res.status(200).json({
      success: true,
      message: "Sale payment updated successfully.",
      sale,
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

export const recordSalePaymentController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const sale = await recordSalePaymentService(
      String(req.params.id),
      req.body as RecordSalePaymentInput,
    );
    return res.status(200).json({
      success: true,
      message: "Customer payment recorded successfully.",
      sale,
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

export const deleteSaleController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const sale = await deleteSaleService(String(req.params.id));
    return res.status(200).json({
      success: true,
      message: "Sales record deleted.",
      sale,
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

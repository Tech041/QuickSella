import type { NextFunction, Request, Response } from "express";
import ErrorHandler from "../../common/errorHandler";
import type {
  CreatePurchaseInput,
  PurchasePaymentStatusInput,
} from "../../utils/validator";
import {
  createPurchaseService,
  listPurchasesService,
  updatePurchasePaymentStatusService,
} from "./purchase.service";

export const listPurchasesController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const purchases = await listPurchasesService();
    return res.status(200).json({ success: true, purchases });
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

export const createPurchaseController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const purchase = await createPurchaseService(
      req.body as CreatePurchaseInput,
    );
    return res.status(201).json({
      success: true,
      message: "Purchase recorded and inventory updated successfully.",
      purchase,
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

export const updatePurchasePaymentStatusController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const purchase = await updatePurchasePaymentStatusService(
      String(req.params.id),
      req.body as PurchasePaymentStatusInput,
    );
    return res.status(200).json({
      success: true,
      message: "Purchase payment status updated successfully.",
      purchase,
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

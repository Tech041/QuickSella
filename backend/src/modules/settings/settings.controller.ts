import type { NextFunction, Request, Response } from "express";
import ErrorHandler from "../../common/errorHandler";
import type { UpdateSettingsInput } from "../../utils/validator";
import {
  listPharmacySettingsService,
  updatePharmacySettingsService,
} from "./settings.service";

export const getSettingsController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const settings = await listPharmacySettingsService();
    return res.status(200).json({ success: true, settings });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(new ErrorHandler(500, error instanceof Error ? error.message : "Internal Server Error"));
  }
};

export const updateSettingsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const settings = await updatePharmacySettingsService(
      req.body as UpdateSettingsInput,
    );
    return res.status(200).json({
      success: true,
      message: "Pharmacy details saved successfully.",
      settings,
    });
  } catch (error) {
    if (error instanceof ErrorHandler) return next(error);
    return next(new ErrorHandler(500, error instanceof Error ? error.message : "Internal Server Error"));
  }
};

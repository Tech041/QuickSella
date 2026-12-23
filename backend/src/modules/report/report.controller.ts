import type { NextFunction, Request, Response } from "express";
import ErrorHandler from "../../common/errorHandler";
import { getReportService } from "./report.service";

export const reportController = async (
  _req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const report = await getReportService();
    return res.status(200).json({ success: true, report });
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

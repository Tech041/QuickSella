import { Router } from "express";
import {
  createSaleSchema,
  recordSalePaymentSchema,
  settleSaleSchema,
  validateBody,
} from "../../utils/validator";
import { authMiddleware } from "../auth/auth.middleware";
import {
  createSaleController,
  deleteSaleController,
  listSalesController,
  markSaleAsPaidController,
  recordSalePaymentController,
} from "./sales.controller";

const salesRouter = Router();

salesRouter.use(authMiddleware(["admin", "manager"]));

salesRouter.get("/", listSalesController);
salesRouter.post("/", validateBody(createSaleSchema), createSaleController);
salesRouter.patch(
  "/:id/pay",
  validateBody(settleSaleSchema),
  markSaleAsPaidController,
);
salesRouter.post(
  "/:id/payments",
  validateBody(recordSalePaymentSchema),
  recordSalePaymentController,
);
salesRouter.delete("/:id", deleteSaleController);

export default salesRouter;

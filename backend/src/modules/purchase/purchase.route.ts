import { Router } from "express";
import {
  createPurchaseSchema,
  purchasePaymentStatusSchema,
  validateBody,
} from "../../utils/validator";
import { authMiddleware } from "../auth/auth.middleware";
import {
  createPurchaseController,
  listPurchasesController,
  updatePurchasePaymentStatusController,
} from "./purchase.controller";

const purchaseRouter = Router();

purchaseRouter.use(authMiddleware(["admin", "manager"]));

purchaseRouter.get("/", listPurchasesController);
purchaseRouter.post(
  "/",
  validateBody(createPurchaseSchema),
  createPurchaseController,
);
purchaseRouter.patch(
  "/:id/payment-status",
  validateBody(purchasePaymentStatusSchema),
  updatePurchasePaymentStatusController,
);

export default purchaseRouter;

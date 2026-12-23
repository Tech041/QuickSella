import { Router } from "express";
import {
  adjustProductStockSchema,
  createProductSchema,
  updateProductSchema,
  validateBody,
} from "../../utils/validator";
import { authMiddleware } from "../auth/auth.middleware";
import {
  adjustProductStockController,
  createProductController,
  deleteProductController,
  expiryReportController,
  inventoryMetricsController,
  listProductsController,
  updateProductController,
} from "./product.controller";


const productRouter = Router();

productRouter.use(authMiddleware(["admin", "manager"]));

productRouter.get("/inventory/metrics", inventoryMetricsController);
productRouter.get("/expiry", expiryReportController);
productRouter.get("/", listProductsController);
productRouter.patch(
  "/:id/stock",
  validateBody(adjustProductStockSchema),
  adjustProductStockController,
);
productRouter.post(
  "/",
  validateBody(createProductSchema),
  createProductController,
);
productRouter.patch(
  "/:id",
  validateBody(updateProductSchema),
  updateProductController,
);
productRouter.delete("/:id", deleteProductController);

export default productRouter;
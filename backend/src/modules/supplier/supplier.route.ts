import { Router } from "express";
import {
  createSupplierSchema,
  updateSupplierSchema,
  validateBody,
} from "../../utils/validator";
import { authMiddleware } from "../auth/auth.middleware";
import {
  createSupplierController,
  deleteSupplierController,
  listSuppliersController,
  updateSupplierController,
} from "./supplier.controller";

const supplierRouter = Router();

supplierRouter.use(authMiddleware(["admin", "manager"]));

supplierRouter.get("/", listSuppliersController);
supplierRouter.post(
  "/",
  validateBody(createSupplierSchema),
  createSupplierController,
);
supplierRouter.patch(
  "/:id",
  validateBody(updateSupplierSchema),
  updateSupplierController,
);
supplierRouter.delete("/:id", deleteSupplierController);

export default supplierRouter;

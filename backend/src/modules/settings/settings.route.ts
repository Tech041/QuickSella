import { Router } from "express";
import { authMiddleware } from "../auth/auth.middleware";
import { updateSettingsSchema, validateBody } from "../../utils/validator";
import {
  getSettingsController,
  updateSettingsController,
} from "./settings.controller";

const settingsRouter = Router();

settingsRouter.use(authMiddleware(["admin", "manager"]));
settingsRouter.get("/", getSettingsController);
settingsRouter.put(
  "/",
  validateBody(updateSettingsSchema),
  updateSettingsController,
);

export default settingsRouter;

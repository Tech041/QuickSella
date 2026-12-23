import { Router } from "express";
import {
  currentUserController,
  deleteManagerController,
  listUsersController,
  loginUserController,
  logoutUserController,
  refreshAuthController,
  registerUserController,
  updateAdminController,
} from "./auth.controller";
import { authMiddleware } from "./auth.middleware";
import {
  loginSchema,
  registerSchema,
  updateAdminSchema,
  validateBody,
} from "../../utils/validator";
import { authLimiter } from "../../common/limiters";

const authRouter = Router();

authRouter.post(
  "/register",
  authLimiter,
  validateBody(registerSchema),
  registerUserController,
);
authRouter.post(
  "/login",
  authLimiter,
  validateBody(loginSchema),
  loginUserController,
);
authRouter.post("/refresh", refreshAuthController);
authRouter.post("/logout", logoutUserController);
authRouter.get("/me", authMiddleware(), currentUserController);
authRouter.get("/admin/users", authMiddleware(["admin"]), listUsersController);
authRouter.patch(
  "/admin/users/:id/update",
  authMiddleware(["admin"]),
  validateBody(updateAdminSchema),
  updateAdminController,
);
authRouter.post(
  "/:id/delete",
  authMiddleware(["admin"]),
  deleteManagerController,
);

export default authRouter;

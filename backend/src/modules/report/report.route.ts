import { Router } from "express";
import { authMiddleware } from "../auth/auth.middleware";
import { reportController } from "./report.controller";

const reportRouter = Router();

reportRouter.use(authMiddleware(["admin", "manager"]));
reportRouter.get("/", reportController);

export default reportRouter;

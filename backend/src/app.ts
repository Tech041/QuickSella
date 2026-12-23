import express, { NextFunction, Request, Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { errorMiddleware } from "./common/errorMiddleware";
import config from "../config/default";
import ErrorHandler from "./common/errorHandler";
import { connectDB } from "./db/db.connection";
import authRouter from "./modules/auth/auth.route";
import productRouter from "./modules/product/product.route";
import salesRouter from "./modules/sales/sales.route";
import supplierRouter from "./modules/supplier/supplier.route";
import purchaseRouter from "./modules/purchase/purchase.route";
import expenseRouter from "./modules/expense/expense.route";
import reportRouter from "./modules/report/report.route";
import settingsRouter from "./modules/settings/settings.route";

const corsOptions = {
  origin: [config.clientUrl],
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "X-Refresh-Token"],
};

const app = express();
app.use(cors(corsOptions));
app.use(express.json());
app.use(helmet());
connectDB();

app.set("trust proxy", 1); //this helps the throttling behind proxy like vercel

// health check for my server
app.get("/", (_req: Request, res: Response) => {
  res.status(200).send("Kodehug server is up and running!");
});

// Prevent caching for all API responses
app.use("/api", (req: Request, res: Response, next: NextFunction) => {
  res.setHeader("Cache-Control", "no-store");
  next();
});

app.use("/api/auth", authRouter);
app.use("/api/products", productRouter);
app.use("/api/sales", salesRouter);
app.use("/api/suppliers", supplierRouter);
app.use("/api/purchases", purchaseRouter);
app.use("/api/expenses", expenseRouter);
app.use("/api/reports", reportRouter);
app.use("/api/settings", settingsRouter);
app.use(errorMiddleware);

// catch all non existing routes
app.use((req: Request, res: Response, next: NextFunction) => {
  const err = new ErrorHandler(404, `Route ${req.originalUrl} does not exist`);
  next(err);
});

// global error middleware
app.use(errorMiddleware);

export default app;

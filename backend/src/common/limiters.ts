import { rateLimit } from "express-rate-limit";

export const authLimiter = rateLimit({
  windowMs: 30 * 60 * 1000, // 30 minutes
  max: 20,
  message: {
    status: 429,
    error: "Too many requests. Retry after 30 minutes.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

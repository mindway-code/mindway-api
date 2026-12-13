import { Router } from "express";
import authRateLimiter from "../../../../core/middlewares/rateLimit.middleware.js";
import authMiddleware from "../../../../core/middlewares/auth.middleware.js";
import { validate } from "../../../../core/middlewares/validate.middleware.js";
import { childActivityParamsSchema, childActivityQuerySchema } from "../../validators/childActivity.validator.js";
import { listChildActivityController } from "./childActivity.controller.js";

export const childActivityRoutes = Router();
childActivityRoutes.get("/children/:childId/activity-history", authRateLimiter, authMiddleware, validate(childActivityParamsSchema, "params"), validate(childActivityQuerySchema, "query"), listChildActivityController);
export default childActivityRoutes;

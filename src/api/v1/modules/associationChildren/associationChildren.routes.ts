import { Router } from "express";
import authRateLimiter from "../../../../core/middlewares/rateLimit.middleware.js";
import authMiddleware from "../../../../core/middlewares/auth.middleware.js";
import { validate } from "../../../../core/middlewares/validate.middleware.js";
import { z } from "zod";
import { createAssociationChildSchema } from "../../validators/associationChildren.validator.js";
import { associateByAccessCodeController, listOwnConnectionsController, disconnectChildController } from "./associationChildren.controller.js";

export const associationChildrenRoutes = Router();

associationChildrenRoutes.post(
  "/association-children",
  authRateLimiter,
  authMiddleware,
  validate(createAssociationChildSchema),
  associateByAccessCodeController,
);

associationChildrenRoutes.get("/association-children", authRateLimiter, authMiddleware, listOwnConnectionsController);
associationChildrenRoutes.delete("/association-children/:childId", authRateLimiter, authMiddleware,
  validate(z.object({ childId: z.string().uuid() }), "params"), disconnectChildController);

export default associationChildrenRoutes;


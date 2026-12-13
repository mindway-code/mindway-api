import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../../../../utils/response.js";
import { listChildActivityService } from "./childActivity.service.js";
import type { ChildActivityAction, ChildActivityArea } from "./childActivity.types.js";
import type { UserRole } from "../../../../utils/crypto/jwt.js";

export async function listChildActivityController(req: Request, res: Response) {
  try {
    const result = await listChildActivityService({
      requesterId: req.user!.id,
      requesterRole: req.user!.role,
      childId: req.params.childId!,
      pageRaw: req.query.page,
      pageSizeRaw: req.query.pageSize,
      filters: {
        ...(req.query.role ? { role: req.query.role as UserRole } : {}),
        ...(req.query.area ? { area: req.query.area as ChildActivityArea } : {}),
        ...(req.query.action ? { action: req.query.action as ChildActivityAction } : {}),
        ...(req.query.from ? { from: req.query.from as unknown as Date } : {}),
        ...(req.query.to ? { to: req.query.to as unknown as Date } : {}),
        ...(req.query.search ? { search: req.query.search as string } : {}),
      },
    });
    return sendSuccess(res, { items: result.items, summary: result.summary }, undefined, { pagination: result.meta.pagination });
  } catch (error) { return sendError(res, error); }
}

import type { Request, Response } from "express";
import { sendError, sendSuccess } from "../../../../utils/response.js";
import {
  createNextRevisionService,
  createReportForChildService,
  deleteReportService,
  getReportByIdService,
  listReportsByChildService,
  listRevisionHistoryService,
  rejectReportService,
  submitReportService,
  updateReportService,
  validateReportService,
} from "./reportsChildren.service.js";
import type { CreateReportsChildDTO, RejectReportDTO, UpdateReportsChildDTO, ValidateReportDTO } from "./reportsChildren.types.js";
import { createChildActivityEvent } from "../../../../infra/database/repositories/childActivity.repository.js";

function requester(req: Request) {
  return { requesterId: req.user!.id, requesterRole: req.user!.role };
}

async function recordReportChange(req: Request, childId: string, action: "CREATED" | "UPDATED" | "DELETED" | "SUBMITTED" | "VALIDATED" | "REJECTED") {
  await createChildActivityEvent({ childId, actorUserId: req.user!.id, area: "REPORT", action, section: "REVISION", requestId: String(req.id ?? "unknown") });
}

export async function listReportsByChildController(req: Request, res: Response) {
  try {
    const result = await listReportsByChildService({
      ...requester(req),
      childId: req.params.childId!,
      pageRaw: req.query.page,
      pageSizeRaw: req.query.pageSize,
    });
    return sendSuccess(res, result.items, undefined, { pagination: result.meta.pagination });
  } catch (error) { return sendError(res, error); }
}

export async function createReportForChildController(req: Request, res: Response) {
  try {
    const report = await createReportForChildService({ ...requester(req), childId: req.params.childId!, dto: req.body as CreateReportsChildDTO });
    await recordReportChange(req, report.childId, "CREATED");
    return sendSuccess(res, report, "Report draft created");
  } catch (error) { return sendError(res, error); }
}

export async function getReportByIdController(req: Request, res: Response) {
  try { return sendSuccess(res, await getReportByIdService({ ...requester(req), reportId: req.params.id! })); }
  catch (error) { return sendError(res, error); }
}

export async function updateReportController(req: Request, res: Response) {
  try {
    const report = await updateReportService({ ...requester(req), reportId: req.params.id!, dto: req.body as UpdateReportsChildDTO });
    await recordReportChange(req, report.childId, "UPDATED");
    return sendSuccess(res, report, "Report draft updated");
  } catch (error) { return sendError(res, error); }
}

export async function submitReportController(req: Request, res: Response) {
  try { const report = await submitReportService({ ...requester(req), reportId: req.params.id! }); await recordReportChange(req, report.childId, "SUBMITTED"); return sendSuccess(res, report, "Report submitted"); }
  catch (error) { return sendError(res, error); }
}

export async function createNextRevisionController(req: Request, res: Response) {
  try { const report = await createNextRevisionService({ ...requester(req), reportId: req.params.id! }); await recordReportChange(req, report.childId, "CREATED"); return sendSuccess(res, report, "Report revision created"); }
  catch (error) { return sendError(res, error); }
}

export async function rejectReportController(req: Request, res: Response) {
  try {
    const report = await rejectReportService({ ...requester(req), reportId: req.params.id!, dto: req.body as RejectReportDTO });
    await recordReportChange(req, report.childId, "REJECTED");
    return sendSuccess(res, report, "Report revision rejected");
  } catch (error) { return sendError(res, error); }
}

export async function listRevisionHistoryController(req: Request, res: Response) {
  try { return sendSuccess(res, await listRevisionHistoryService({ ...requester(req), reportId: req.params.id! })); }
  catch (error) { return sendError(res, error); }
}

export async function deleteReportController(req: Request, res: Response) {
  try { const current = await getReportByIdService({ ...requester(req), reportId: req.params.id! }); const result = await deleteReportService({ ...requester(req), reportId: req.params.id! }); await recordReportChange(req, current.childId, "DELETED"); return sendSuccess(res, result, "Report archived"); }
  catch (error) { return sendError(res, error); }
}

export async function validateReportController(req: Request, res: Response) {
  try {
    const report = await validateReportService({
      ...requester(req),
      reportId: req.params.id!,
      idempotencyKey: req.get("Idempotency-Key")!.trim(),
      requestId: String(req.id ?? "unknown"),
      dto: req.body as ValidateReportDTO,
      stepUp: req.stepUp!,
    });
    if (!req.stepUp!.idempotentReplay) await recordReportChange(req, report.childId, "VALIDATED");
    return sendSuccess(res, report, "Report revision validated");
  } catch (error) {
    return sendError(res, error);
  }
}

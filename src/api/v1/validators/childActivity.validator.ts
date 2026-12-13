import { z } from "zod";

export const childActivityParamsSchema = z.object({ childId: z.string().uuid() });

export const childActivityQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional(),
  pageSize: z.coerce.number().int().min(1).max(100).optional(),
  role: z.enum(["admin", "common", "enterprise", "professional", "therapist"]).optional(),
  area: z.enum(["CHILD_PROFILE", "ANAMNESIS", "REPORT"]).optional(),
  action: z.enum(["ACCESSED", "CREATED", "UPDATED", "DELETED", "SUBMITTED", "VALIDATED", "REJECTED"]).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  search: z.string().trim().min(1).max(120).optional(),
}).refine((value) => !value.from || !value.to || value.from < value.to, { message: "from must be before to", path: ["to"] });

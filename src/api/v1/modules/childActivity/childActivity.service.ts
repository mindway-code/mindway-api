import { forbidden, notFound } from "../../../../core/errors/httpError.js";
import { pagination } from "../../../../utils/pagination.js";
import { getChildById } from "../../../../infra/database/repositories/children.repository.js";
import { listChildActivityEvents } from "../../../../infra/database/repositories/childActivity.repository.js";
import { findAssociationByUserAndChild } from "../../../../infra/database/repositories/associationChildren.repository.js";
import type { UserRole } from "../../../../utils/crypto/jwt.js";
import type { ChildActivityFilters } from "./childActivity.types.js";

export type ChildActivityServiceDeps = {
  forbidden: typeof forbidden;
  notFound: typeof notFound;
  pagination: typeof pagination;
  getChildById: typeof getChildById;
  findAssociationByUserAndChild: typeof findAssociationByUserAndChild;
  listChildActivityEvents: typeof listChildActivityEvents;
};

export function makeChildActivityServices(deps: ChildActivityServiceDeps) {
async function listChildActivityService(params: {
  requesterId: string;
  requesterRole: UserRole;
  childId: string;
  pageRaw: unknown;
  pageSizeRaw: unknown;
  filters: ChildActivityFilters;
}) {
  const child = await deps.getChildById(params.childId);
  if (!child) throw deps.notFound("Child not found");
  const isResponsible = child.responsibleId === params.requesterId || child.secondaryResponsibleId === params.requesterId;
  const hasDirectAccess = params.requesterRole === "admin" || isResponsible;
  const association = hasDirectAccess ? null : await deps.findAssociationByUserAndChild(params.requesterId, params.childId);
  if (!hasDirectAccess && !association) throw deps.forbidden();
  const { page, pageSize, skip, take } = deps.pagination(params.pageRaw, params.pageSizeRaw);
  const result = await deps.listChildActivityEvents({ childId: params.childId, skip, take, filters: params.filters });
  return { ...result, meta: { pagination: { page, pageSize, total: result.total, totalPages: Math.max(1, Math.ceil(result.total / pageSize)) } } };
}
return { listChildActivityService };
}

export const { listChildActivityService } = makeChildActivityServices({ forbidden, notFound, pagination, getChildById, findAssociationByUserAndChild, listChildActivityEvents });

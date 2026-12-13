import { prisma } from "../prisma/client.js";
import type { ChildActivityAction, ChildActivityArea, ChildActivityFilters, ChildActivityRecord, ChildActivitySummary } from "../../../api/v1/modules/childActivity/childActivity.types.js";

const activitySelect = {
  id: true,
  childId: true,
  actorUserId: true,
  actorName: true,
  actorRole: true,
  area: true,
  action: true,
  section: true,
  createdAt: true,
} as const;

function toRecord(row: any): ChildActivityRecord {
  return {
    id: row.id,
    childId: row.childId,
    actor: { userId: row.actorUserId, name: row.actorName, role: row.actorRole },
    area: row.area,
    action: row.action,
    section: row.section,
    occurredAt: row.createdAt,
  };
}

export async function createChildActivityEvent(input: {
  childId: string;
  actorUserId: string;
  area: ChildActivityArea;
  action: ChildActivityAction;
  section?: string | null;
  requestId?: string | null;
}): Promise<ChildActivityRecord> {
  return prisma.$transaction(async (tx) => {
    const actor = await tx.user.findUnique({ where: { id: input.actorUserId }, select: { name: true, role: true } });
    if (!actor) throw new Error("Activity actor not found");
    const created = await tx.childActivityEvent.create({
      data: {
        childId: input.childId,
        actorUserId: input.actorUserId,
        actorName: actor.name,
        actorRole: actor.role,
        area: input.area,
        action: input.action,
        section: input.section ?? null,
        requestId: input.requestId ?? null,
      },
      select: activitySelect,
    });
    return toRecord(created);
  });
}

export async function listChildActivityEvents(params: {
  childId: string;
  skip: number;
  take: number;
  filters: ChildActivityFilters;
}): Promise<{ items: ChildActivityRecord[]; total: number; summary: ChildActivitySummary }> {
  const { childId, skip, take, filters } = params;
  const filteredWhere = {
    childId,
    ...(filters.role ? { actorRole: filters.role } : {}),
    ...(filters.area ? { area: filters.area } : {}),
    ...(filters.action ? { action: filters.action } : {}),
    ...(filters.from || filters.to ? { createdAt: { ...(filters.from ? { gte: filters.from } : {}), ...(filters.to ? { lt: filters.to } : {}) } } : {}),
    ...(filters.search ? { actorName: { contains: filters.search, mode: "insensitive" as const } } : {}),
  };
  const changes = ["CREATED", "UPDATED", "DELETED", "SUBMITTED", "VALIDATED", "REJECTED"] as const;
  const [rows, total, totalAccesses, totalChanges, actors, lastAccess] = await prisma.$transaction([
    prisma.childActivityEvent.findMany({ where: filteredWhere, skip, take, orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: activitySelect }),
    prisma.childActivityEvent.count({ where: filteredWhere }),
    prisma.childActivityEvent.count({ where: { childId, action: "ACCESSED" } }),
    prisma.childActivityEvent.count({ where: { childId, action: { in: [...changes] } } }),
    prisma.childActivityEvent.findMany({ where: { childId }, distinct: ["actorUserId"], select: { actorUserId: true } }),
    prisma.childActivityEvent.findFirst({ where: { childId, action: "ACCESSED" }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: activitySelect }),
  ]);
  return {
    items: rows.map(toRecord),
    total,
    summary: { totalAccesses, totalChanges, distinctUsers: actors.length, lastAccess: lastAccess ? toRecord(lastAccess) : null },
  };
}

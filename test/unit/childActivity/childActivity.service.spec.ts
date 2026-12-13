import { beforeEach, describe, expect, it, jest } from "@jest/globals";
import { makeChildActivityServices } from "../../../src/api/v1/modules/childActivity/childActivity.service.js";
import { forbidden, notFound } from "../../../src/core/errors/httpError.js";

describe("child activity history service", () => {
  const getChildById = jest.fn<(...args: any[]) => Promise<any>>();
  const listChildActivityEvents = jest.fn<(...args: any[]) => Promise<any>>();
  const service = makeChildActivityServices({
    forbidden,
    notFound,
    pagination: (() => ({ page: 2, pageSize: 10, skip: 10, take: 10 })) as any,
    getChildById: getChildById as any,
    listChildActivityEvents: listChildActivityEvents as any,
  });

  beforeEach(() => { getChildById.mockReset(); listChildActivityEvents.mockReset(); });

  it("allows a responsible user and preserves filters and pagination", async () => {
    getChildById.mockResolvedValue({ id: "child", responsibleId: "owner", secondaryResponsibleId: null });
    listChildActivityEvents.mockResolvedValue({ items: [], total: 21, summary: { totalAccesses: 3, totalChanges: 4, distinctUsers: 2, lastAccess: null } });
    const result = await service.listChildActivityService({ requesterId: "owner", requesterRole: "common", childId: "child", pageRaw: 2, pageSizeRaw: 10, filters: { role: "therapist", area: "ANAMNESIS" } });
    expect(listChildActivityEvents).toHaveBeenCalledWith({ childId: "child", skip: 10, take: 10, filters: { role: "therapist", area: "ANAMNESIS" } });
    expect(result.meta.pagination).toEqual({ page: 2, pageSize: 10, total: 21, totalPages: 3 });
  });

  it("allows an administrator who is not a responsible user", async () => {
    getChildById.mockResolvedValue({ id: "child", responsibleId: "owner", secondaryResponsibleId: null });
    listChildActivityEvents.mockResolvedValue({ items: [], total: 0, summary: { totalAccesses: 0, totalChanges: 0, distinctUsers: 0, lastAccess: null } });
    await expect(service.listChildActivityService({ requesterId: "admin", requesterRole: "admin", childId: "child", pageRaw: 1, pageSizeRaw: 10, filters: {} })).resolves.toBeDefined();
  });

  it("denies an associated professional from reading the complete history", async () => {
    getChildById.mockResolvedValue({ id: "child", responsibleId: "owner", secondaryResponsibleId: null });
    await expect(service.listChildActivityService({ requesterId: "professional", requesterRole: "professional", childId: "child", pageRaw: 1, pageSizeRaw: 10, filters: {} })).rejects.toMatchObject({ statusCode: 403 });
    expect(listChildActivityEvents).not.toHaveBeenCalled();
  });
});

import type { UserRole } from "../../../../utils/crypto/jwt.js";

export type ChildActivityArea = "CHILD_PROFILE" | "ANAMNESIS" | "REPORT";
export type ChildActivityAction = "ACCESSED" | "CREATED" | "UPDATED" | "DELETED" | "SUBMITTED" | "VALIDATED" | "REJECTED";

export type ChildActivityRecord = {
  id: string;
  childId: string;
  actor: { userId: string; name: string; role: UserRole };
  area: ChildActivityArea;
  action: ChildActivityAction;
  section: string | null;
  occurredAt: Date;
};

export type ChildActivityFilters = {
  role?: UserRole;
  area?: ChildActivityArea;
  action?: ChildActivityAction;
  from?: Date;
  to?: Date;
  search?: string;
};

export type ChildActivitySummary = {
  totalAccesses: number;
  totalChanges: number;
  distinctUsers: number;
  lastAccess: ChildActivityRecord | null;
};

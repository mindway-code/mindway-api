import { prisma } from "../prisma/client.js";
import type { AssociationChildRecord } from "../../../api/v1/modules/associationChildren/associationChildren.types.js";

const associationChildSelect = {
  id: true,
  userId: true,
  childId: true,
  createdAt: true,
  updatedAt: true,
} as const;

export async function findAssociationByUserAndChild(
  userId: string,
  childId: string
): Promise<AssociationChildRecord | null> {
  return prisma.associationChild.findFirst({
    where: { userId, childId },
    select: associationChildSelect,
  }) as Promise<AssociationChildRecord | null>;
}

export async function createAssociationChild(userId: string, childId: string): Promise<AssociationChildRecord> {
  const created = await prisma.associationChild.create({
    data: { userId, childId },
    select: associationChildSelect,
  });

  return created as unknown as AssociationChildRecord;
}

export async function listOwnChildAssociations(userId: string) {
  return prisma.associationChild.findMany({
    where: { userId },
    select: { ...associationChildSelect, child: { select: { id: true, name: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function deleteOwnChildAssociation(userId: string, childId: string) {
  return prisma.associationChild.deleteMany({ where: { userId, childId } });
}

export default { findAssociationByUserAndChild, createAssociationChild };


-- CreateEnum
CREATE TYPE "ChildActivityArea" AS ENUM ('CHILD_PROFILE', 'ANAMNESIS', 'REPORT');

-- CreateEnum
CREATE TYPE "ChildActivityAction" AS ENUM ('ACCESSED', 'CREATED', 'UPDATED', 'DELETED', 'SUBMITTED', 'VALIDATED', 'REJECTED');

-- CreateTable
CREATE TABLE "child_activity_events" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "actor_user_id" UUID NOT NULL,
    "actor_name" TEXT NOT NULL,
    "actor_role" "UserRole" NOT NULL,
    "area" "ChildActivityArea" NOT NULL,
    "action" "ChildActivityAction" NOT NULL,
    "section" TEXT,
    "request_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "child_activity_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "child_activity_events_child_id_created_at_idx" ON "child_activity_events"("child_id", "created_at");
CREATE INDEX "child_activity_events_child_id_actor_role_created_at_idx" ON "child_activity_events"("child_id", "actor_role", "created_at");
CREATE INDEX "child_activity_events_child_id_area_action_created_at_idx" ON "child_activity_events"("child_id", "area", "action", "created_at");
CREATE INDEX "child_activity_events_actor_user_id_created_at_idx" ON "child_activity_events"("actor_user_id", "created_at");

-- AddForeignKey
ALTER TABLE "child_activity_events" ADD CONSTRAINT "child_activity_events_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

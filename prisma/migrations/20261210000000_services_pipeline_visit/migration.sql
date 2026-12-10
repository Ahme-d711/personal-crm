-- CreateEnum
CREATE TYPE "ContactStage" AS ENUM ('LEAD', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'CLIENT', 'LOST');

-- AlterEnum
ALTER TYPE "ActivityType" ADD VALUE 'VISIT';

-- AlterTable
ALTER TABLE "Activity" ADD COLUMN     "nextStep" TEXT,
ADD COLUMN     "nextStepDate" TIMESTAMP(3),
ADD COLUMN     "outcome" TEXT;

-- AlterTable
ALTER TABLE "Contact" ADD COLUMN     "stage" "ContactStage" NOT NULL DEFAULT 'LEAD';

-- CreateTable
CREATE TABLE "Service" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "defaultPrice" DOUBLE PRECISION,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Service_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactService" (
    "id" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "serviceId" TEXT NOT NULL,
    "stage" "ContactStage" NOT NULL DEFAULT 'LEAD',
    "value" DOUBLE PRECISION,
    "notes" TEXT,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "convertedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ContactService_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContactStageHistory" (
    "id" TEXT NOT NULL,
    "contactId" TEXT NOT NULL,
    "serviceId" TEXT,
    "fromStage" "ContactStage",
    "toStage" "ContactStage" NOT NULL,
    "note" TEXT,
    "changedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactStageHistory_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Service_name_key" ON "Service"("name");

-- CreateIndex
CREATE INDEX "Service_isActive_idx" ON "Service"("isActive");

-- CreateIndex
CREATE INDEX "ContactService_contactId_idx" ON "ContactService"("contactId");

-- CreateIndex
CREATE INDEX "ContactService_serviceId_idx" ON "ContactService"("serviceId");

-- CreateIndex
CREATE INDEX "ContactService_stage_idx" ON "ContactService"("stage");

-- CreateIndex
CREATE UNIQUE INDEX "ContactService_contactId_serviceId_key" ON "ContactService"("contactId", "serviceId");

-- CreateIndex
CREATE INDEX "ContactStageHistory_contactId_changedAt_idx" ON "ContactStageHistory"("contactId", "changedAt");

-- CreateIndex
CREATE INDEX "ContactStageHistory_serviceId_idx" ON "ContactStageHistory"("serviceId");

-- CreateIndex
CREATE INDEX "Contact_stage_idx" ON "Contact"("stage");

-- AddForeignKey
ALTER TABLE "ContactService" ADD CONSTRAINT "ContactService_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactService" ADD CONSTRAINT "ContactService_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactStageHistory" ADD CONSTRAINT "ContactStageHistory_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "Contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactStageHistory" ADD CONSTRAINT "ContactStageHistory_serviceId_fkey" FOREIGN KEY ("serviceId") REFERENCES "Service"("id") ON DELETE SET NULL ON UPDATE CASCADE;


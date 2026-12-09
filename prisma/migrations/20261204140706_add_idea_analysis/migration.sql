-- CreateTable
CREATE TABLE "idea_analysis" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "totalScore" INTEGER NOT NULL,
    "maxScore" INTEGER NOT NULL DEFAULT 100,
    "criteria" JSONB NOT NULL,
    "strengths" JSONB NOT NULL,
    "weaknesses" JSONB NOT NULL,
    "recommendations" JSONB NOT NULL,
    "sourceHash" TEXT NOT NULL,
    "model" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "idea_analysis_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "idea_analysis_projectId_key" ON "idea_analysis"("projectId");

-- AddForeignKey
ALTER TABLE "idea_analysis" ADD CONSTRAINT "idea_analysis_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "idea_project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

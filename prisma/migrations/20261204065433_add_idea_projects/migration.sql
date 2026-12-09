-- CreateTable
CREATE TABLE "idea_project" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL DEFAULT '',
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "answers" JSONB NOT NULL DEFAULT '{}',
    "additionalAnswers" JSONB NOT NULL DEFAULT '{}',
    "selectedVersion" TEXT NOT NULL DEFAULT 'original',
    "currentStep" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'draft',
    "publishedAt" TIMESTAMP(3),
    "publicationContent" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "publicationVersionTitle" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "idea_project_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "idea_project_userId_idx" ON "idea_project"("userId");

-- CreateIndex
CREATE INDEX "idea_project_status_idx" ON "idea_project"("status");

-- AddForeignKey
ALTER TABLE "idea_project" ADD CONSTRAINT "idea_project_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

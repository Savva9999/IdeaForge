-- CreateTable
CREATE TABLE "project_like" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_like_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_comment" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "project_comment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_like_projectId_idx" ON "project_like"("projectId");

-- CreateIndex
CREATE UNIQUE INDEX "project_like_userId_projectId_key" ON "project_like"("userId", "projectId");

-- CreateIndex
CREATE INDEX "project_comment_projectId_createdAt_idx" ON "project_comment"("projectId", "createdAt");

-- CreateIndex
CREATE INDEX "project_comment_userId_idx" ON "project_comment"("userId");

-- AddForeignKey
ALTER TABLE "project_like" ADD CONSTRAINT "project_like_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_like" ADD CONSTRAINT "project_like_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "idea_project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_comment" ADD CONSTRAINT "project_comment_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_comment" ADD CONSTRAINT "project_comment_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "idea_project"("id") ON DELETE CASCADE ON UPDATE CASCADE;

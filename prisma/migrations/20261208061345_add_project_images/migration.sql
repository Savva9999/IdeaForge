-- CreateTable
CREATE TABLE "project_image" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "publicId" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_image_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "project_image_publicId_key" ON "project_image"("publicId");

-- CreateIndex
CREATE INDEX "project_image_userId_idx" ON "project_image"("userId");

-- AddForeignKey
ALTER TABLE "project_image" ADD CONSTRAINT "project_image_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

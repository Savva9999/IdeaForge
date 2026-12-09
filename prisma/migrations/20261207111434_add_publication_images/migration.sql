-- AlterTable
ALTER TABLE "idea_project" ADD COLUMN     "publicationImages" TEXT[] DEFAULT ARRAY[]::TEXT[];

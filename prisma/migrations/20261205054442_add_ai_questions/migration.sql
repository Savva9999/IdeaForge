-- AlterTable
ALTER TABLE "idea_project" ADD COLUMN     "additionalQuestions" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "additionalQuestionsHash" TEXT;

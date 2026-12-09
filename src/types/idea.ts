import type { ProjectCategory } from "@/types/project";

export interface IdeaDraft {
  title: string;
  description: string;
  category: ProjectCategory | "";
  tags: string[];
}

export interface IdeaAnalysisAnswer {
  criterionId: string;
  answer: string;
}

export interface IdeaCriterion {
  id: string;
  title: string;
  description: string;
  weight: number;
  placeholder: string;
}

export interface IdeaCriterionResult {
  criterionId: string;
  title: string;
  score: number;
  maxScore: number;
  feedback: string;
}

export interface IdeaAnalysisResult {
  score: number;
  maxScore: number;
  criteria: IdeaCriterionResult[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export type IdeaVersionType = "original" | "improved" | "mixed";

export interface IdeaVersion {
  id: string;
  type: IdeaVersionType;
  title: string;
  description: string;
  content: string[];
}

export interface IdeaProject {
  id: string;
  title: string;
  description: string;
  category: ProjectCategory | "";
  tags: string[];
  publicationImages?: string[];
  answers: Record<string, string>;
  additionalAnswers: Record<string, string>;

  selectedVersion: IdeaVersionType;
  currentStep: number;

  createdAt: string;
  updatedAt: string;

  status?: "draft" | "published";
  publishedAt?: string;
  publicationContent: string[];
  publicationSections?: {
    id: string;
    title: string;
    source: "original" | "improved";
    text: string;
  }[];
  publicationVersionTitle?: string;
}
import { createHash } from "node:crypto";

interface IdeaAnalysisSource {
  title: string;
  description: string;
  category: string;
  answers: Record<string, string>;
  additionalAnswers: Record<string, string>;
}

export function createIdeaAnalysisHash(
  source: IdeaAnalysisSource
): string {
  const normalized = JSON.stringify({
    title: source.title.trim(),
    description: source.description.trim(),
    category: source.category,
    answers: Object.fromEntries(
      Object.entries(source.answers).sort(([a], [b]) =>
        a.localeCompare(b)
      )
    ),
    additionalAnswers: Object.fromEntries(
      Object.entries(source.additionalAnswers).sort(([a], [b]) =>
        a.localeCompare(b)
      )
    ),
  });

  return createHash("sha256")
    .update(normalized, "utf8")
    .digest("hex");
}

export function createIdeaQuestionsHash(
  source: Omit<IdeaAnalysisSource, "additionalAnswers">
): string {
  const normalized = JSON.stringify({
    title: source.title.trim(),
    description: source.description.trim(),
    category: source.category,
    answers: Object.fromEntries(
      Object.entries(source.answers).sort(([a], [b]) =>
        a.localeCompare(b)
      )
    ),
  });

  return createHash("sha256")
    .update(normalized, "utf8")
    .digest("hex");
}
interface IdeaAnalysisSource {
  title: string;
  description: string;
  category: string;
  answers: Record<string, string>;
  additionalAnswers: Record<string, string>;
}

export function createIdeaAnalysisSource(
  source: IdeaAnalysisSource
): string {
  return JSON.stringify({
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
}
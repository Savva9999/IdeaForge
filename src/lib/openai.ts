import OpenAI from "openai";

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  throw new Error("OPENAI_API_KEY не задан в .env");
}

export const openai = new OpenAI({
  apiKey,
});

export interface AICriterion {
  id: string;
  title: string;
  description: string;
  weight: number;
}

export interface IdeaAnalysisInput {
  title: string;
  description: string;
  category: string;
  answers: Record<string, string>;
  additionalAnswers: Record<string, string>;
  criteria: AICriterion[];
}

export interface AICriterionResult {
  id: string;
  rating: number;
  feedback: string;
}

export interface AIIdeaAnalysisResult {
  criteria: AICriterionResult[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

export async function analyzeIdeaWithAI(
  idea: IdeaAnalysisInput
): Promise<AIIdeaAnalysisResult> {
  const response = await openai.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-4.1-mini",

    instructions: `
Ты профессиональный аналитик стартапов и бизнес-идей.

Оцени идею объективно, критически и аргументированно.

Оцени каждый критерий по шкале от 0 до 10:
0 — критерий отсутствует или совершенно не проработан.
5 — средняя проработка, имеются существенные недостатки.
10 — отличная проработка, убедительные доказательства.

Не выдумывай факты, исследования, рынок или подтверждения.
Если информации недостаточно, укажи это в feedback.
Не завышай оценки ради положительного впечатления.

Верни сильные стороны, слабые стороны и практические рекомендации.
Ответ должен быть на русском языке.
`,

    input: JSON.stringify({
      idea: {
        title: idea.title,
        description: idea.description,
        category: idea.category,
        answers: idea.answers,
        additionalAnswers: idea.additionalAnswers,
      },
      criteria: idea.criteria,
    }),

    text: {
      format: {
        type: "json_schema",
        name: "idea_analysis",
        strict: true,
        schema: {
          type: "object",
          additionalProperties: false,
          properties: {
            criteria: {
              type: "array",
              items: {
                type: "object",
                additionalProperties: false,
                properties: {
                  id: { type: "string" },
                  rating: { type: "integer" },
                  feedback: { type: "string" },
                },
                required: ["id", "rating", "feedback"],
              },
            },
            strengths: {
              type: "array",
              items: { type: "string" },
            },
            weaknesses: {
              type: "array",
              items: { type: "string" },
            },
            recommendations: {
              type: "array",
              items: { type: "string" },
            },
          },
          required: [
            "criteria",
            "strengths",
            "weaknesses",
            "recommendations",
          ],
        },
      },
    },
  });

  if (!response.output_text) {
    throw new Error("OpenAI вернул пустой ответ");
  }

  const result = JSON.parse(
    response.output_text
  ) as AIIdeaAnalysisResult;

  if (
    result.criteria.length !== idea.criteria.length ||
    !result.criteria.every(
      (item) =>
        idea.criteria.some((criterion) => criterion.id === item.id) &&
        Number.isInteger(item.rating) &&
        item.rating >= 0 &&
        item.rating <= 10
    )
  ) {
    throw new Error("AI вернул некорректные оценки критериев");
  }

  return result;
}
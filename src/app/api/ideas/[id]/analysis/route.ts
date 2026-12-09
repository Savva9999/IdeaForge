import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { Type } from "@google/genai";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-server";
import { gemini, GEMINI_MODEL } from "@/lib/gemini";
import { createIdeaAnalysisHash } from "@/lib/idea-analysis-hash";
import { ideaCriteria, totalCriteriaWeight } from "@/services/mock/idea-criteria";

interface AnalysisCriterion {
  id: string;
  score: number;
  maxScore: number;
  feedback: string;
}

interface GeneratedAnalysis {
  criteria: AnalysisCriterion[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
}

interface RouteContext {
  params: Promise<{ id: string }>;
}

function toStringRecord(value: Prisma.JsonValue): Record<string, string> {
  if (
    value === null ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return {};
  }

  return Object.fromEntries(
    Object.entries(value).filter(
      ([, item]) => typeof item === "string"
    )
  ) as Record<string, string>;
}

function isValidGeneratedAnalysis(
  data: unknown
): data is GeneratedAnalysis {
  if (!data || typeof data !== "object") {
    return false;
  }

  const analysis = data as Record<string, unknown>;

  if (
    !Array.isArray(analysis.criteria) ||
    !Array.isArray(analysis.strengths) ||
    !Array.isArray(analysis.weaknesses) ||
    !Array.isArray(analysis.recommendations)
  ) {
    return false;
  }

  const validCriteria = analysis.criteria.every((criterion) => {
    if (!criterion || typeof criterion !== "object") {
      return false;
    }

    const item = criterion as Record<string, unknown>;

    return (
      typeof item.id === "string" &&
      typeof item.score === "number" &&
      Number.isInteger(item.score) &&
      typeof item.feedback === "string"
    );
  });

  const validTextLists = [
    analysis.strengths,
    analysis.weaknesses,
    analysis.recommendations
  ].every(
    (list) =>
      list.length <= 10 &&
      list.every(
        (item) =>
          typeof item === "string" &&
          item.trim().length > 0 &&
          item.length <= 2000
      )
  );

  return validCriteria && validTextLists;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходима авторизация" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const project = await prisma.ideaProject.findFirst({
      where: {
        id,
        userId: session.user.id
      },
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        answers: true,
        additionalAnswers: true,
        analysis: true
      }
    });

    if (!project) {
      return NextResponse.json(
        { error: "Проект не найден" },
        { status: 404 }
      );
    }

    const currentHash = createIdeaAnalysisHash({
      title: project.title,
      description: project.description,
      category: project.category,
      answers: toStringRecord(project.answers),
      additionalAnswers: toStringRecord(project.additionalAnswers)
    });

    const isCurrent =
      project.analysis !== null &&
      project.analysis.sourceHash === currentHash;

    return NextResponse.json({
      success: true,
      analysis: isCurrent ? project.analysis : null,
      isCurrent
    });
  } catch (error) {
    console.error("GET idea analysis error:", error);

    return NextResponse.json(
      { error: "Не удалось получить анализ идеи" },
      { status: 500 }
    );
  }
}

export async function POST(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходима авторизация" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const project = await prisma.ideaProject.findFirst({
      where: {
        id,
        userId: session.user.id
      },
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        answers: true,
        additionalAnswers: true,
        analysis: true
      }
    });

    if (!project) {
      return NextResponse.json(
        { error: "Проект не найден" },
        { status: 404 }
      );
    }

    const answers = toStringRecord(project.answers);
    const additionalAnswers = toStringRecord(
      project.additionalAnswers
    );

    const sourceHash = createIdeaAnalysisHash({
      title: project.title,
      description: project.description,
      category: project.category,
      answers,
      additionalAnswers
    });

    // Если исходные данные не изменились, возвращаем готовый анализ.
    if (
      project.analysis &&
      project.analysis.sourceHash === sourceHash
    ) {
      return NextResponse.json({
        success: true,
        analysis: project.analysis,
        cached: true
      });
    }

    const criteriaDescription = ideaCriteria
      .map(
        (criterion) =>
          `${criterion.id}: ${criterion.title}. ${criterion.description} Вес: ${criterion.weight}.`
      )
      .join("\n");

    const prompt = `
Ты — профессиональный эксперт по оценке бизнес-идей и стартап-проектов.

Твоя задача — объективно проанализировать ИСХОДНУЮ идею пользователя.

Название идеи:
${project.title}

Описание:
${project.description}

Категория:
${project.category}

Ответы пользователя по критериям:
${JSON.stringify(answers, null, 2)}

Дополнительные ответы:
${JSON.stringify(additionalAnswers, null, 2)}

Критерии оценки:
${criteriaDescription}

Общие правила:
1. Оценивай только информацию, которую действительно предоставил пользователь.
2. Не придумывай факты, исследования, статистику, клиентов или результаты.
3. Не завышай оценки ради положительного впечатления.
4. Если информации недостаточно, снижай оценку и объясняй, чего не хватает.
5. Учитывай соответствие ответа конкретному критерию, его полноту и реалистичность.
6. Для каждого критерия верни отдельную оценку и понятное объяснение.
7. Оценка каждого критерия должна быть целым числом от 0 до его веса включительно.
8. Не изменяй идентификаторы критериев.
9. Отвечай на русском языке.

Сильные стороны:
Укажи реальные преимущества идеи, которые подтверждаются ответами пользователя.

Слабые стороны:
Укажи конкретные недостатки, пробелы и риски исходной идеи.

Рекомендации:
Предложи конкретные действия, которые помогут улучшить идею.

Верни результат строго в JSON согласно заданной структуре.
`;

    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            criteria: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  score: { type: Type.INTEGER },
                  feedback: { type: Type.STRING }
                },
                required: ["id", "score", "feedback"]
              }
            },
            strengths: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            weaknesses: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: [
            "criteria",
            "strengths",
            "weaknesses",
            "recommendations"
          ]
        }
      }
    });

    const responseText = response.text;

    if (!responseText) {
      throw new Error("Gemini вернул пустой ответ");
    }

    const generated: unknown = JSON.parse(responseText);

    if (!isValidGeneratedAnalysis(generated)) {
      throw new Error("Gemini вернул некорректную структуру анализа");
    }

    const expectedIds = ideaCriteria.map((criterion) => criterion.id);
    const receivedIds = generated.criteria.map((criterion) => criterion.id);

    if (
      receivedIds.length !== expectedIds.length ||
      new Set(receivedIds).size !== expectedIds.length ||
      !expectedIds.every((id) => receivedIds.includes(id))
    ) {
      throw new Error("Gemini вернул неправильный набор критериев");
    }

    const criteria: AnalysisCriterion[] = ideaCriteria.map((criterion) => {
      const generatedCriterion = generated.criteria.find(
        (item) => item.id === criterion.id
      );

      if (
        !generatedCriterion ||
        generatedCriterion.score < 0 ||
        generatedCriterion.score > criterion.weight ||
        generatedCriterion.feedback.trim().length === 0 ||
        generatedCriterion.feedback.length > 2000
      ) {
        throw new Error(
          `Некорректная оценка критерия: ${criterion.id}`
        );
      }

      return {
        id: criterion.id,
        score: generatedCriterion.score,
        maxScore: criterion.weight,
        feedback: generatedCriterion.feedback
      };
    });

    const totalScore = criteria.reduce(
      (total, criterion) => total + criterion.score,
      0
    );

    const analysis = await prisma.ideaAnalysis.upsert({
      where: {
        projectId: id
      },
      create: {
        projectId: id,
        totalScore,
        maxScore: totalCriteriaWeight,
        criteria: criteria as unknown as Prisma.InputJsonValue,
        strengths: generated.strengths as Prisma.InputJsonValue,
        weaknesses: generated.weaknesses as Prisma.InputJsonValue,
        recommendations: generated.recommendations as Prisma.InputJsonValue,
        sourceHash,
        model: GEMINI_MODEL
      },
      update: {
        totalScore,
        maxScore: totalCriteriaWeight,
        criteria: criteria as unknown as Prisma.InputJsonValue,
        strengths: generated.strengths as Prisma.InputJsonValue,
        weaknesses: generated.weaknesses as Prisma.InputJsonValue,
        recommendations: generated.recommendations as Prisma.InputJsonValue,
        sourceHash,
        model: GEMINI_MODEL
      }
    });

    return NextResponse.json({
      success: true,
      analysis,
      cached: false
    });
  } catch (error) {
    console.error("POST idea analysis error:", error);

    return NextResponse.json(
      { error: "Не удалось выполнить анализ идеи" },
      { status: 500 }
    );
  }
}
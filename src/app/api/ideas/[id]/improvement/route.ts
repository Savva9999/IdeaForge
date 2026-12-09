import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { Type } from "@google/genai";

import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-server";
import { gemini, GEMINI_MODEL } from "@/lib/gemini";
import { createIdeaAnalysisHash } from "@/lib/idea-analysis-hash";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface ImprovedIdea {
  title: string;
  description: string;
  problem: string;
  solution: string;
  valueProposition: string;
  targetAudience: string;
  keyFeatures: string[];
  businessModel: string;
  differentiation: string;
  developmentPlan: string[];
}

function isImprovedIdea(value: unknown): value is ImprovedIdea {
  if (!value || typeof value !== "object") {
    return false;
  }

  const idea = value as Record<string, unknown>;

  return (
    typeof idea.title === "string" &&
    typeof idea.description === "string" &&
    typeof idea.problem === "string" &&
    typeof idea.solution === "string" &&
    typeof idea.valueProposition === "string" &&
    typeof idea.targetAudience === "string" &&
    Array.isArray(idea.keyFeatures) &&
    idea.keyFeatures.every((item) => typeof item === "string") &&
    typeof idea.businessModel === "string" &&
    typeof idea.differentiation === "string" &&
    Array.isArray(idea.developmentPlan) &&
    idea.developmentPlan.every((item) => typeof item === "string")
  );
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
        userId: session.user.id,
      },
    });

    if (!project) {
      return NextResponse.json(
        { error: "Проект не найден" },
        { status: 404 }
      );
    }

    const answers =
      project.answers &&
      typeof project.answers === "object" &&
      !Array.isArray(project.answers)
        ? Object.fromEntries(
            Object.entries(project.answers).filter(
              ([, value]) => typeof value === "string"
            )
          ) as Record<string, string>
        : {};

    const additionalAnswers =
      project.additionalAnswers &&
      typeof project.additionalAnswers === "object" &&
      !Array.isArray(project.additionalAnswers)
        ? Object.fromEntries(
            Object.entries(project.additionalAnswers).filter(
              ([, value]) => typeof value === "string"
            )
          ) as Record<string, string>
        : {};

    const sourceHash = createIdeaAnalysisHash({
      title: project.title,
      description: project.description,
      category: project.category,
      answers,
      additionalAnswers,
    });

    const cachedVersion = project.improvedVersion;

    if (
      project.improvedVersionHash === sourceHash &&
      isImprovedIdea(cachedVersion)
    ) {
      return NextResponse.json({
        success: true,
        version: cachedVersion,
        cached: true,
      });
    }

    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL,

      contents: JSON.stringify({
        originalIdea: {
          title: project.title,
          description: project.description,
          category: project.category,
          tags: project.tags,
        },
        questionnaireAnswers: answers,
        additionalAnswers,
      }),

      config: {
        systemInstruction: `
Ты профессиональный аналитик стартапов и продуктовый стратег.

Твоя задача — превратить исходную идею пользователя
в более развитую, продуманную и перспективную концепцию.

Важно:
- Не ограничивайся простым переписыванием текста.
- Развивай первоначальную задумку, сохраняя её основную суть.
- Используй ответы пользователя и дополнительные уточнения.
- Предлагай реалистичные решения, а не фантастические возможности.
- Не придумывай факты, исследования, статистику или гарантии успеха.
- Если информации недостаточно, делай осторожные предположения.
- Не превращай небольшую идею в чрезмерно сложный проект.
- Все ответы должны быть на русском языке.
- План развития должен содержать конкретные последовательные шаги.
`,

        responseMimeType: "application/json",

        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            description: { type: Type.STRING },
            problem: { type: Type.STRING },
            solution: { type: Type.STRING },
            valueProposition: { type: Type.STRING },
            targetAudience: { type: Type.STRING },
            keyFeatures: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            businessModel: { type: Type.STRING },
            differentiation: { type: Type.STRING },
            developmentPlan: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: [
            "title",
            "description",
            "problem",
            "solution",
            "valueProposition",
            "targetAudience",
            "keyFeatures",
            "businessModel",
            "differentiation",
            "developmentPlan",
          ],
        },
      },
    });

    if (!response.text) {
      throw new Error("Gemini вернул пустой ответ");
    }

    const parsed = JSON.parse(response.text) as unknown;

    if (!isImprovedIdea(parsed)) {
      throw new Error("Gemini вернул некорректную структуру идеи");
    }

    await prisma.ideaProject.update({
      where: {
        id: project.id,
      },
      data: {
        improvedVersion: parsed as unknown as Prisma.InputJsonValue,
        improvedVersionHash: sourceHash,
      },
    });

    return NextResponse.json({
      success: true,
      version: parsed,
      cached: false,
    });
  } catch (error) {
    console.error("Improve idea error:", error);

    return NextResponse.json(
      { error: "Не удалось улучшить идею" },
      { status: 500 }
    );
  }
}
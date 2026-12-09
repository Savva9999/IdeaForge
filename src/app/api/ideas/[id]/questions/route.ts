import { NextRequest, NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-server";
import { gemini, GEMINI_MODEL } from "@/lib/gemini";
import { Type } from "@google/genai";
import { createIdeaQuestionsHash } from "@/lib/idea-analysis-hash";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface GeneratedQuestion {
  id: string;
  title: string;
  description: string;
  placeholder: string;
  category: string;
}

function isGeneratedQuestion(value: unknown): value is GeneratedQuestion {
  if (!value || typeof value !== "object") {
    return false;
  }

  const question = value as Record<string, unknown>;

  return (
    typeof question.id === "string" &&
    typeof question.title === "string" &&
    typeof question.description === "string" &&
    typeof question.placeholder === "string" &&
    typeof question.category === "string"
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

    const sourceHash = `ai-questions-v2:${createIdeaQuestionsHash({
      title: project.title,
      description: project.description,
      category: project.category,
      answers,
    })}`;

    const cachedQuestions = project.additionalQuestions;

    if (
      project.additionalQuestionsHash === sourceHash &&
      Array.isArray(cachedQuestions) &&
      cachedQuestions.every(isGeneratedQuestion)
    ) {
      return NextResponse.json({
        success: true,
        questions: cachedQuestions,
        cached: true,
      });
    }

    const response = await gemini.models.generateContent({
      model: GEMINI_MODEL,

      contents: JSON.stringify({
        title: project.title,
        description: project.description,
        category: project.category,
        tags: project.tags,
        answers,
        additionalAnswers,
      }),

      config: {
        systemInstruction: `
Ты эксперт по развитию бизнес-идей и стартапов.

Твоя задача — определить, каких важных сведений не хватает
для качественного улучшения идеи.

Правила:
- Анализируй смысл, а не просто наличие заполненных полей.
- Не задавай вопросы, на которые уже есть ясный ответ.
- Не задавай вопросы ради количества.
- Если информации достаточно, верни пустой массив.
- Если есть существенные пробелы, сформируй от 1 до 5 вопросов.
- Каждый вопрос должен уточнять конкретную важную деталь.
- Не спрашивай пользователя о том, что можно разумно вывести
  из уже предоставленной информации.
- Не требуй обязательного ответа.
- Не повторяй вопросы.
- Ответ должен быть на русском языке.
        `,

        responseMimeType: "application/json",

        responseSchema: {
          type: Type.OBJECT,
          properties: {
            questions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  title: { type: Type.STRING },
                  description: { type: Type.STRING },
                  placeholder: { type: Type.STRING },
                  category: { type: Type.STRING },
                },
                required: [
                  "id",
                  "title",
                  "description",
                  "placeholder",
                  "category",
                ],
              },
            },
          },
          required: ["questions"],
        },
      },
    });

    const outputText = response.text;

    if (!outputText) {
      throw new Error("Gemini вернул пустой ответ");
    }

    const parsed = JSON.parse(outputText) as {
      questions: unknown[];
    };

    if (
      !Array.isArray(parsed.questions) ||
      parsed.questions.length > 5 ||
      !parsed.questions.every(isGeneratedQuestion)
    ) {
      throw new Error("Gemini вернул некорректные вопросы");
    }

    const uniqueQuestions = Array.from(
      new Map(
        parsed.questions.map((question) => [
          question.id,
          question,
        ])
      ).values()
    );

    const questions = uniqueQuestions.map((question, index) => ({
      ...question,
      id: `ai_question_${index + 1}`,
    }));

    await prisma.ideaProject.update({
      where: {
        id: project.id,
      },
      data: {
        additionalQuestions:
          questions as unknown as Prisma.InputJsonValue,
        additionalQuestionsHash: sourceHash,
      },
    });

    return NextResponse.json({
      success: true,
      questions,
      cached: false,
    });
  } catch (error) {
    console.error("Generate idea questions error:", error);

    return NextResponse.json(
      { error: "Не удалось сгенерировать дополнительные вопросы" },
      { status: 500 }
    );
  }
}
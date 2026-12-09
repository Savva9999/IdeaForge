import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-server";
import { updateAchievementProgress } from "@/lib/gamification";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const session = await requireAuth();

    if (!session) {
      return NextResponse.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const result = await prisma.$transaction(
      async (tx) => {
        const project = await tx.ideaProject.findFirst({
          where: {
            id,
            userId: session.user.id
          },
          include: {
            analysis: true
          }
        });

      if (!project) {
        throw new Error("PROJECT_NOT_FOUND");
      }

      if (project.status === "published") {
        return {
          alreadyPublished: true,
          xpAwarded: 0
        };
      }

      if (
        project.title.trim().length < 5 ||
        project.description.trim().length < 30 ||
        !project.category ||
        !project.analysis
      ) {
        throw new Error("PROJECT_NOT_READY");
      }

      await tx.ideaProject.update({
        where: { id },
        data: {
          status: "published",
          publishedAt: new Date()
        }
      });

      let xpAwarded = 0;

        // 1. Первая идея
        const firstIdea = await updateAchievementProgress(
        tx,
        session.user.id,
        "first-idea"
        );

        xpAwarded += firstIdea.xpAwarded;

        // 2. Генератор идей
        const ideaCollector = await updateAchievementProgress(
        tx,
        session.user.id,
        "idea-collector"
        );

        xpAwarded += ideaCollector.xpAwarded;

        // 3. Публикация без дополнительных вопросов ИИ
        const additionalQuestions = Array.isArray(
        project.additionalQuestions
        )
        ? project.additionalQuestions
        : [];

        if (additionalQuestions.length === 0) {
        const noFollowUp = await updateAchievementProgress(
            tx,
            session.user.id,
            "no-follow-up"
        );

        xpAwarded += noFollowUp.xpAwarded;
        }

        // 4. Оригинальная или улучшенная версия
        if (project.selectedVersion === "original") {
        const originalAuthor = await updateAchievementProgress(
            tx,
            session.user.id,
            "original-author"
        );

        xpAwarded += originalAuthor.xpAwarded;
        }

        if (project.selectedVersion === "improved") {
        const ideaEvolution = await updateAchievementProgress(
            tx,
            session.user.id,
            "idea-evolution"
        );

        xpAwarded += ideaEvolution.xpAwarded;
        }

        return {
          alreadyPublished: false,
          xpAwarded
        };
        },
          {
            maxWait: 10000,
            timeout: 20000
          }
        );

    return NextResponse.json({
      success: true,
      ...result
    });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "PROJECT_NOT_FOUND") {
        return NextResponse.json(
          { error: "Проект не найден" },
          { status: 404 }
        );
      }

      if (error.message === "PROJECT_NOT_READY") {
        return NextResponse.json(
          { error: "Сначала заполни проект и заверши AI-анализ" },
          { status: 400 }
        );
      }
    }

    console.error("POST publish project error:", error);

    return NextResponse.json(
      { error: "Не удалось опубликовать проект" },
      { status: 500 }
    );
  }
}
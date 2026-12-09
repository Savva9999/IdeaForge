import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-server";
import { updateAchievementProgress } from "@/lib/gamification";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: NextRequest,
  context: RouteContext
) {
  try {
    const { id: projectId } = await context.params;
    const session = await requireAuth();

    const project = await prisma.ideaProject.findFirst({
      where: {
        id: projectId,
        status: "published"
      },
      select: {
        id: true
      }
    });

    if (!project) {
      return NextResponse.json(
        { error: "Проект не найден" },
        { status: 404 }
      );
    }

    const [likes, comments, existingLike] = await Promise.all([
      prisma.projectLike.count({
        where: { projectId }
      }),
      prisma.projectComment.count({
        where: { projectId }
      }),
      session
        ? prisma.projectLike.findUnique({
            where: {
              userId_projectId: {
                userId: session.user.id,
                projectId
              }
            },
            select: { id: true }
          })
        : Promise.resolve(null)
    ]);

    return NextResponse.json({
      likes,
      comments,
      liked: Boolean(existingLike)
    });
  } catch (error) {
    console.error("GET project engagement error:", error);

    return NextResponse.json(
      { error: "Не удалось загрузить статистику проекта" },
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
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const { id: projectId } = await context.params;
    const userId = session.user.id;

    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.ideaProject.findFirst({
        where: {
          id: projectId,
          status: "published"
        },
        select: {
          id: true,
          userId: true
        }
      });

      if (!project) {
        throw new Error("PROJECT_NOT_FOUND");
      }

      if (project.userId === userId) {
        throw new Error("OWN_PROJECT");
      }

      const existingLike = await tx.projectLike.findUnique({
        where: {
          userId_projectId: {
            userId,
            projectId
          }
        }
      });

      if (existingLike) {
        await tx.projectLike.delete({
          where: {
            id: existingLike.id
          }
        });

        const likes = await tx.projectLike.count({
          where: { projectId }
        });

        return {
          liked: false,
          likes,
          xpAwarded: 0
        };
      }

      await tx.projectLike.create({
        data: {
          userId,
          projectId
        }
      });

      await tx.notification.create({
        data: {
          userId: project.userId,
          type: "like",
          title: "Новый лайк",
          description: "Кто-то оценил ваш проект.",
          href: `/ideas/${projectId}`
        }
      });

      let xpAwarded = 0;

      const popularity = await updateAchievementProgress(
        tx,
        project.userId,
        "popularity"
      );

      xpAwarded += popularity.xpAwarded;

      const projectsWithLikes = await tx.ideaProject.findMany({
        where: {
          userId: project.userId,
          status: "published"
        },
        select: {
          _count: {
            select: {
              likes: true
            }
          }
        }
      });

      const maxProjectLikes = Math.max(
        0,
        ...projectsWithLikes.map(
          (item) => item._count.likes
        )
      );

      const spotlight = await tx.userAchievement.findUnique({
        where: {
          userId_achievementId: {
            userId: project.userId,
            achievementId: "spotlight"
          }
        }
      });

      const previousProgress = spotlight?.progress ?? 0;

      if (maxProjectLikes > previousProgress) {
        const spotlightResult = await updateAchievementProgress(
          tx,
          project.userId,
          "spotlight",
          maxProjectLikes - previousProgress
        );

        xpAwarded += spotlightResult.xpAwarded;
      }

      const likes = await tx.projectLike.count({
        where: { projectId }
      });

      return {
        liked: true,
        likes,
        xpAwarded
      };
    });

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

      if (error.message === "OWN_PROJECT") {
        return NextResponse.json(
          { error: "Нельзя поставить лайк собственному проекту" },
          { status: 403 }
        );
      }
    }

    console.error("POST project like error:", error);

    return NextResponse.json(
      { error: "Не удалось обработать лайк" },
      { status: 500 }
    );
  }
}
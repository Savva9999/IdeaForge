import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-server";
import { updateAchievementProgress } from "@/lib/gamification";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(
  _request: Request,
  context: RouteContext
) {
  try {
    const { id } = await context.params;

    const project = await prisma.ideaProject.findFirst({
      where: {
        id,
        status: "published"
      },
      select: {
        comments: {
          orderBy: {
            createdAt: "desc"
          },
          select: {
            id: true,
            text: true,
            createdAt: true,
            userId: true,
            user: {
              select: {
                name: true
              }
            }
          }
        }
      }
    });

    if (!project) {
      return Response.json(
        { error: "Проект не найден" },
        { status: 404 }
      );
    }

    return Response.json({
      comments: project.comments.map((comment) => ({
        id: comment.id,
        text: comment.text,
        createdAt: comment.createdAt.toISOString(),
        userId: comment.userId,
        author: comment.user.name || "Пользователь"
      }))
    });
  } catch (error) {
    console.error("Ошибка загрузки комментариев:", error);

    return Response.json(
      { error: "Не удалось загрузить комментарии" },
      { status: 500 }
    );
  }
}

export async function POST(
  request: Request,
  context: RouteContext
) {
  try {
    const session = await requireAuth();

    if (!session) {
      return Response.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const text =
      typeof body.text === "string"
        ? body.text.trim()
        : "";

    if (!text || text.length > 1000) {
      return Response.json(
        { error: "Комментарий должен содержать от 1 до 1000 символов" },
        { status: 400 }
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const project = await tx.ideaProject.findFirst({
        where: {
          id,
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

      const comment = await tx.projectComment.create({
        data: {
          projectId: id,
          userId: session.user.id,
          text
        },
        select: {
          id: true,
          text: true,
          createdAt: true,
          userId: true,
          user: {
            select: {
              name: true
            }
          }
        }
      });

      if (project.userId !== session.user.id) {
        await tx.notification.create({
            data: {
            userId: project.userId,
            type: "comment",
            title: "Новый комментарий",
            description: `${comment.user.name || "Пользователь"} оставил комментарий к вашему проекту.`,
            href: `/ideas/${id}`
            }
        });
      }

      await updateAchievementProgress(
        tx,
        session.user.id,
        "community-voice"
      );

      const projects = await tx.ideaProject.findMany({
        where: {
          userId: project.userId,
          status: "published"
        },
        select: {
          _count: {
            select: {
              comments: true
            }
          }
        }
      });

      const maxComments = Math.max(
        0,
        ...projects.map((item) => item._count.comments)
      );

      const currentAchievement =
        await tx.userAchievement.findUnique({
          where: {
            userId_achievementId: {
              userId: project.userId,
              achievementId: "discussed-idea"
            }
          }
        });

      const previousProgress =
        currentAchievement?.progress ?? 0;

      if (maxComments > previousProgress) {
        await updateAchievementProgress(
          tx,
          project.userId,
          "discussed-idea",
          maxComments - previousProgress
        );
      }

      return comment;
    });

    return Response.json({
      comment: {
        id: result.id,
        text: result.text,
        createdAt: result.createdAt.toISOString(),
        userId: result.userId,
        author: result.user.name || "Пользователь"
      }
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "PROJECT_NOT_FOUND"
    ) {
      return Response.json(
        { error: "Проект не найден" },
        { status: 404 }
      );
    }

    console.error("Ошибка добавления комментария:", error);

    return Response.json(
      { error: "Не удалось добавить комментарий" },
      { status: 500 }
    );
  }
}
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-server";

interface RouteContext {
  params: Promise<{
    id: string;
    commentId: string;
  }>;
}

export async function DELETE(
  _request: Request,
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

    const { id, commentId } = await context.params;

    const comment = await prisma.projectComment.findFirst({
      where: {
        id: commentId,
        projectId: id,
        userId: session.user.id
      },
      select: {
        id: true
      }
    });

    if (!comment) {
      return Response.json(
        { error: "Комментарий не найден или у вас нет прав на его удаление" },
        { status: 404 }
      );
    }

    await prisma.projectComment.delete({
      where: {
        id: comment.id
      }
    });

    return Response.json({
      success: true
    });
  } catch (error) {
    console.error("Ошибка удаления комментария:", error);

    return Response.json(
      { error: "Не удалось удалить комментарий" },
      { status: 500 }
    );
  }
}
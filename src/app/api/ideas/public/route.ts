import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const projects = await prisma.ideaProject.findMany({
      where: {
        status: "published"
      },
      orderBy: {
        publishedAt: "desc"
      },
      select: {
        id: true,
        title: true,
        description: true,
        category: true,
        tags: true,
        publishedAt: true,
        createdAt: true,
        updatedAt: true,
        publicationImages: true,
        user: {
          select: {
            name: true
          }
        }
      }
    });

    return Response.json({
      success: true,
      projects
    });
  } catch (error) {
    console.error("Ошибка загрузки публичных проектов:", error);

    return Response.json(
      { error: "Не удалось загрузить проекты" },
      { status: 500 }
    );
  }
}
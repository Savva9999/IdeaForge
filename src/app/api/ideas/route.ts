import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth-server";

export async function POST(request: Request) {
  try {
    const session = await requireAuth();

    if (!session) {
      return Response.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    let body: any;

      try {
        body = await request.json();
      } catch {
        return Response.json(
          { error: "Некорректный формат запроса" },
          { status: 400 }
        );
      }

    if (
      typeof body.id !== "string" ||
      !body.id ||
      typeof body.title !== "string" ||
      typeof body.description !== "string"
    ) {
      return Response.json(
        { error: "Некорректные данные проекта" },
        { status: 400 }
      );
    }

    const tags = Array.isArray(body.tags)
      ? body.tags
          .filter((tag: unknown) => typeof tag === "string")
          .slice(0, 5)
      : [];

    const publicationContent = Array.isArray(body.publicationContent)
      ? body.publicationContent.filter(
          (item: unknown) => typeof item === "string"
        )
      : [];
    
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;

    const requestedImages: string[] = Array.isArray(body.publicationImages)
      ? Array.from(
          new Set<string>(
            body.publicationImages.filter(
              (image: unknown): image is string =>
                typeof image === "string"
            )
          )
        ).slice(0, 5)
      : [];

    
    const ownedImages = requestedImages.length > 0
      ? await prisma.projectImage.findMany({
          where: {
            userId: session.user.id,
            url: {
              in: requestedImages,
            },
          },
          select: {
            url: true,
          },
        })
      : [];

    const ownedImageUrls = new Set<string>(
      ownedImages.map((image) => image.url)
    );

    const publicationImages: string[] = requestedImages.filter(
      (image: string) => ownedImageUrls.has(image)
    );

    const publicationSections = Array.isArray(body.publicationSections)
    ? body.publicationSections
        .filter(
          (section: unknown) =>
            section !== null &&
            typeof section === "object" &&
            !Array.isArray(section) &&
            typeof (section as Record<string, unknown>).title === "string" &&
            typeof (section as Record<string, unknown>).text === "string"
        )
        .slice(0, 30)
    : [];

    const answers =
      body.answers &&
      typeof body.answers === "object" &&
      !Array.isArray(body.answers)
        ? body.answers
        : {};

    const additionalAnswers =
      body.additionalAnswers &&
      typeof body.additionalAnswers === "object" &&
      !Array.isArray(body.additionalAnswers)
        ? body.additionalAnswers
        : {};

    const selectedVersion = [
      "original",
      "improved",
      "mixed"
    ].includes(body.selectedVersion)
      ? body.selectedVersion
      : "improved";

    const existingProject = await prisma.ideaProject.findUnique({
      where: { id: body.id }
    });

    if (
      existingProject &&
      existingProject.userId !== session.user.id
    ) {
      return Response.json(
        { error: "Проект не найден" },
        { status: 404 }
      );
    }

    const status =
      existingProject?.status === "published"
        ? "published"
        : "draft";

    const publishedAt =
      existingProject?.publishedAt ?? null;

    const projectData = {
      title: body.title.slice(0, 80),
      description: body.description.slice(0, 1500),
      category:
        typeof body.category === "string"
          ? body.category
          : "",
      tags,
      answers: answers as Prisma.InputJsonValue,
      additionalAnswers:
        additionalAnswers as Prisma.InputJsonValue,
      selectedVersion,
      currentStep: Number.isInteger(body.currentStep)
        ? Math.min(Math.max(body.currentStep, 0), 5)
        : 1,
      status,
      publishedAt,
      publicationContent,
      publicationImages,
      publicationSections:
        publicationSections as Prisma.InputJsonValue,
      publicationVersionTitle:
        typeof body.publicationVersionTitle === "string"
          ? body.publicationVersionTitle
          : null
    };

    let project;

    if (existingProject) {
      project = await prisma.ideaProject.update({
        where: { id: body.id },
        data: projectData
      });
    } else {
      project = await prisma.ideaProject.create({
        data: {
          id: body.id,
          userId: session.user.id,
          ...projectData
        }
      });
    }

    return Response.json({
      success: true,
      project
    });
  } catch (error) {
    console.error("Ошибка сохранения проекта:", error);

    return Response.json(
      { error: "Не удалось сохранить проект" },
      { status: 500 }
    );
  }
}


export async function GET() {
  try {
    const session = await requireAuth();

    if (!session) {
      return Response.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    const projects = await prisma.ideaProject.findMany({
      where: {
        userId: session.user.id
      },
      orderBy: {
        updatedAt: "desc"
      }
    });

    return Response.json({
      success: true,
      projects
    });
  } catch (error) {
    console.error("Ошибка загрузки проектов:", error);

    return Response.json(
      { error: "Не удалось загрузить проекты" },
      { status: 500 }
    );
  }
}


export async function DELETE(request: Request) {
  try {
    const session = await requireAuth();

    if (!session) {
      return Response.json(
        { error: "Необходимо войти в аккаунт" },
        { status: 401 }
      );
    }

    let body: { id?: unknown };

      try {
        body = await request.json();
      } catch {
        return Response.json(
          { error: "Некорректный формат запроса" },
          { status: 400 }
        );
      }

      const { id } = body;

    if (typeof id !== "string" || !id.trim()) {
      return Response.json(
        { error: "Некорректный ID проекта" },
        { status: 400 }
      );
    }

    const project = await prisma.ideaProject.findFirst({
      where: {
        id,
        userId: session.user.id
      }
    });

    if (!project) {
      return Response.json(
        { error: "Проект не найден" },
        { status: 404 }
      );
    }

    await prisma.ideaProject.delete({
      where: { id: project.id }
    });

    return Response.json({
      success: true,
      message: "Проект удалён"
    });
  } catch (error) {
    console.error("Ошибка удаления проекта:", error);

    return Response.json(
      { error: "Не удалось удалить проект" },
      { status: 500 }
    );
  }
}
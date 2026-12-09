import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const projects = await prisma.ideaProject.findMany({
      where: {
        status: "published"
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
            name: true,
            image: true
          }
        },
        analysis: {
          select: {
            totalScore: true,
            maxScore: true
          }
        }
      },
      orderBy: {
        publishedAt: "desc"
      }
    });

    return NextResponse.json({
      success: true,
      projects: projects.map((project) => ({
        id: project.id,
        title: project.title,
        description: project.description,
        category: project.category,
        tags: project.tags,
        publishedAt: project.publishedAt,
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
        publicationImages: project.publicationImages,
        user: {
          name: project.user.name,
          image: project.user.image
        },
        score: project.analysis?.totalScore ?? null,
        maxScore: project.analysis?.maxScore ?? 100
      }))
    });
  } catch (error) {
    console.error("GET published projects error:", error);

    return NextResponse.json(
      { error: "Не удалось загрузить проекты" },
      { status: 500 }
    );
  }
}
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RouteContext {
  params: Promise<{ id: string }>;
}

interface PublicationSection {
  id: string;
  title: string;
  source: string;
  text: string;
}

function isPublicationSection(
  value: unknown
): value is PublicationSection {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value)
  ) {
    return false;
  }

  const section = value as Record<string, unknown>;

  return (
    typeof section.id === "string" &&
    typeof section.title === "string" &&
    typeof section.source === "string" &&
    typeof section.text === "string"
  );
}

function createImprovedSections(
  improvedVersion: unknown
) {
  if (
    !improvedVersion ||
    typeof improvedVersion !== "object" ||
    Array.isArray(improvedVersion)
  ) {
    return [];
  }

  const version = improvedVersion as Record<string, unknown>;

  const sections = [
    {
      id: "problem",
      title: "Проблема",
      value: version.problem
    },
    {
      id: "solution",
      title: "Решение",
      value: version.solution
    },
    {
      id: "value-proposition",
      title: "Ценностное предложение",
      value: version.valueProposition
    },
    {
      id: "target-audience",
      title: "Целевая аудитория",
      value: version.targetAudience
    },
    {
      id: "key-features",
      title: "Ключевые возможности",
      value: version.keyFeatures
    },
    {
      id: "business-model",
      title: "Бизнес-модель",
      value: version.businessModel
    },
    {
      id: "differentiation",
      title: "Конкурентные преимущества",
      value: version.differentiation
    },
    {
      id: "development-plan",
      title: "План развития",
      value: version.developmentPlan
    }
  ];

  return sections
    .filter((section) => {
      return (
        (typeof section.value === "string" &&
          section.value.trim().length > 0) ||
        (Array.isArray(section.value) &&
          section.value.length > 0 &&
          section.value.every(
            (item) => typeof item === "string"
          ))
      );
    })
    .map((section) => ({
      id: section.id,
      title: section.title,
      source: "improved",
      text: Array.isArray(section.value)
        ? section.value.join("\n")
        : section.value as string
    }));
}

export async function GET(
    _request: NextRequest,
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
          id: true,
          title: true,
          description: true,
          category: true,
          tags: true,
          selectedVersion: true,
          publishedAt: true,
          publicationContent: true,
          publicationImages: true,
          publicationSections: true,
          publicationVersionTitle: true,
          improvedVersion: true,
          analysis: {
            select: {
              totalScore: true,
              maxScore: true
            }
          }
        }
      });

      if (!project) {
        return NextResponse.json(
          { error: "Проект не найден" },
          { status: 404 }
        );
      }

  const rawSections: unknown = project.publicationSections;

  const savedSections: PublicationSection[] =
    Array.isArray(rawSections)
      ? rawSections.filter(isPublicationSection)
      : [];

  const restoredSections: PublicationSection[] =
    savedSections.length > 0
      ? savedSections
      : project.selectedVersion === "improved"
        ? createImprovedSections(project.improvedVersion)
        : [];

  const publicationContent =
    project.publicationContent.length > 0
      ? project.publicationContent
      : restoredSections.map((section) => section.text);

    return NextResponse.json({
      success: true,
      project: {
        id: project.id,
        title: project.title,
        description: project.description,
        category: project.category,
        tags: project.tags,
        selectedVersion: project.selectedVersion,
        publishedAt: project.publishedAt,
        publicationImages: project.publicationImages,
        publicationContent,
        publicationSections: restoredSections,
        publicationVersionTitle:
          project.publicationVersionTitle
      },
      score: project.analysis?.totalScore ?? null,
      maxScore: project.analysis?.maxScore ?? 100
    });
  } catch (error) {
    console.error("GET public project error:", error);

    return NextResponse.json(
      { error: "Не удалось загрузить проект" },
      { status: 500 }
    );
  }
}
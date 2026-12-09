"use client";
import { ProjectDiscussion } from "@/features/projects/ProjectDiscussion";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Tag,
  X
} from "lucide-react";

import type { IdeaProject } from "@/types/idea";

export default function IdeaPublicationPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();

  const [project, setProject] = useState<IdeaProject | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [score, setScore] = useState<number | null>(null);
  const [maxScore, setMaxScore] = useState(100);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  
  useEffect(() => {
    let isMounted = true;

    async function loadProject() {
      try {
        const response = await fetch(
          `/api/projects/${params.id}`,
          { cache: "no-store" }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Не удалось загрузить публикацию"
          );
        }

        if (!isMounted) return;

        setProject(data.project);
        setScore(data.score);
        setMaxScore(data.maxScore ?? 100);
      } catch (error) {
        console.error("Ошибка загрузки публикации:", error);

        if (isMounted) {
          setProject(null);
        }
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadProject();

    return () => {
      isMounted = false;
    };
  }, [params.id]);

  if (isLoading) {
    return (
      <div className="page-container mx-auto max-w-4xl">
        <div className="surface-card p-10 text-center text-gray-500">
          Загружаем публикацию...
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="page-container mx-auto max-w-4xl">
        <div className="surface-card p-10 text-center">
          <h1 className="text-xl font-bold text-gray-900">
            Публикация не найдена
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Возможно, проект был удалён или недоступен в этом браузере.
          </p>

          <button
            type="button"
            onClick={() => router.push("/explore")}
            className="btn-primary mt-6"
          >
            Перейти к идеям
          </button>
        </div>
      </div>
    );
  }

  const publishedDate = project.publishedAt
    ? new Date(project.publishedAt).toLocaleDateString("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
      })
    : null;
  const publicationSections = project.publicationSections ?? [];
  const hasStructuredSections = publicationSections.length > 0;
  return (
    <div className="page-container mx-auto max-w-4xl space-y-6">
      <button
        type="button"
        onClick={() => router.push("/explore")}
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-violet-600"
      >
        <ArrowLeft size={17} />
        К исследованию идей
      </button>

      <section className="surface-card overflow-hidden">
        <div className="border-b border-gray-100 bg-gradient-to-r from-violet-50 to-white p-6 md:p-10">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
              <CheckCircle2 size={14} />
              Опубликовано
            </span>

            {publishedDate && (
              <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                <CalendarDays size={14} />
                {publishedDate}
              </span>
            )}
          </div>

          <p className="mb-3 text-xs font-bold uppercase tracking-wider text-violet-600">
            {project.category || "Идея"}
          </p>

          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <h1 className="max-w-3xl text-3xl font-bold tracking-tight text-gray-900 md:text-4xl">
              {project.title || "Без названия"}
            </h1>

            {score !== null && (
              <div className="flex shrink-0 items-center gap-3 rounded-2xl border border-violet-100 bg-white/90 px-4 py-3 shadow-sm sm:ml-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-lg font-bold text-violet-700">
                  {score}
                </div>

                <div>
                  <p className="text-sm font-bold text-gray-900">
                    Потенциал идеи
                  </p>

                  <p className="mt-0.5 text-xs text-gray-500">
                    {score} из {maxScore} баллов
                  </p>
                </div>
              </div>
            )}
          </div>

          <p className="mt-5 max-w-3xl whitespace-pre-wrap text-base leading-8 text-gray-600">
            {project.description}
          </p>

          {project.tags.length > 0 && (
            <div className="mt-6 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-medium text-violet-700 ring-1 ring-violet-100"
                >
                  <Tag size={13} />
                  {tag}
                </span>
              ))}
            </div>
          )}

          {project.publicationImages &&
            project.publicationImages.length > 0 && (
              <div className="mt-8">
                <h2 className="mb-4 text-lg font-bold text-gray-900">
                  Изображения проекта
                </h2>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {project.publicationImages.map((image, index) => (
                    <button
                      type="button"
                      key={`${image}-${index}`}
                      onClick={() => setSelectedImage(image)}
                      className="group overflow-hidden rounded-2xl border border-gray-100 bg-gray-50 cursor-zoom-in"
                    >
                      <img
                        src={image}
                        alt={`Изображение проекта ${index + 1}`}
                        className="h-64 w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    </button>
                  ))}
                </div>
              </div>
            )}
        </div>

        <div className="space-y-7 p-6 md:p-10">
          <div>
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-gray-900">
                  Содержание публикации
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Основные разделы и детали проекта
                </p>
              </div>

              <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                {project.selectedVersion === "original"
                  ? "Оригинальная версия"
                  : project.selectedVersion === "improved"
                    ? "Улучшенная версия"
                    : "Смешанная версия"}
              </span>
            </div>

            <div className="space-y-4">
              {hasStructuredSections ? (
                publicationSections.map((section, index) => {
                  const isList =
                    section.id.includes("features") ||
                    section.id.includes("plan");

                  const items = section.text
                    .split("\n")
                    .map((item) => item.trim())
                    .filter(Boolean);

                  return (
                    <article
                      key={section.id}
                      className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:border-violet-200 md:p-6"
                    >
                      <div className="mb-4 flex items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-sm font-bold text-violet-700">
                          {String(index + 1).padStart(2, "0")}
                        </span>

                        <h3 className="text-base font-bold text-gray-900">
                          {section.title}
                        </h3>
                      </div>

                      {isList && items.length > 1 ? (
                        <ul className="space-y-3 pl-1">
                          {items.map((item, itemIndex) => (
                            <li
                              key={itemIndex}
                              className="flex gap-3 text-sm leading-7 text-gray-600"
                            >
                              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-violet-500" />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                          {section.text}
                        </p>
                      )}
                    </article>
                  );
                })
              ) : project.publicationContent?.length ? (
                project.publicationContent.map((block, index) => (
                  <article
                    key={index}
                    className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm md:p-6"
                  >
                    <h3 className="mb-3 text-base font-bold text-gray-900">
                      Раздел {index + 1}
                    </h3>

                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                      {block}
                    </p>
                  </article>
                ))
              ) : (
                <p className="text-sm text-gray-400">
                  Содержимое публикации пока не сохранено.
                </p>
              )}
            </div>
          </div>    
        </div>
      </section>

      <ProjectDiscussion
        projectId={project.id}
        initialLikes={0}
        initialComments={0}
      />

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
          onClick={() => setSelectedImage(null)}
        >
          <button
            type="button"
            onClick={() => setSelectedImage(null)}
            className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            aria-label="Закрыть изображение"
          >
            <X size={22} />
          </button>

          <img
            src={selectedImage}
            alt={`Изображение проекта ${project.title}`}
            onClick={(event) => event.stopPropagation()}
            className="max-h-[90vh] max-w-[95vw] rounded-xl object-contain"
          />
        </div>
      )}
    </div>
  );
}
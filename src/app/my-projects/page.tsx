"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useAuthModal } from "@/components/auth/AuthProvider";
import Link from "next/link";
import {
  ArrowUpRight,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  Clock3,
  Sparkles,
  FileText,
} from "lucide-react";

import type { IdeaProject } from "@/types/idea";

type ProjectFilter = "all" | "published" | "draft";

export default function MyProjectsPage() {
  const [projects, setProjects] = useState<IdeaProject[]>([]);
  const { data: session, isPending } = authClient.useSession();
  const { requireAuth } = useAuthModal();
  const isAuthenticated = Boolean(session?.user);
  const userId = session?.user?.id;
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<ProjectFilter>("all");
  const [isLoaded, setIsLoaded] = useState(false);

  const loadProjects = useCallback(async () => {
    try {
      const response = await fetch("/api/ideas");

      if (!response.ok) {
        throw new Error("Не удалось загрузить проекты");
      }

      const data = await response.json();

      setProjects(data.projects);
    } catch (error) {
      console.error("Ошибка загрузки проектов:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;

    if (!userId) {
      setProjects([]);
      setIsLoaded(true);
      requireAuth();
      return;
    }

    loadProjects();

    window.addEventListener(
      "ideaforge-projects-updated",
      loadProjects
    );

    window.addEventListener("storage", loadProjects);

    return () => {
      window.removeEventListener(
        "ideaforge-projects-updated",
        loadProjects
      );

      window.removeEventListener("storage", loadProjects);
    };
  }, [loadProjects, isPending, userId, requireAuth]);

  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchesSearch =
        project.title.toLowerCase().includes(search.toLowerCase()) ||
        project.description.toLowerCase().includes(search.toLowerCase());

      const matchesFilter =
        filter === "all" ||
        (filter === "published" && project.status === "published") ||
        (filter === "draft" && project.status !== "published");

      return matchesSearch && matchesFilter;
    });
  }, [projects, search, filter]);

  const publishedCount = projects.filter(
    (project) => project.status === "published"
  ).length;

  const draftCount = projects.length - publishedCount;

  const handleDelete = async (project: IdeaProject) => {
    const confirmed = window.confirm(
      `Удалить проект «${project.title || "Без названия"}»? Это действие нельзя отменить.`
    );

    if (!confirmed) return;

    try {
      const response = await fetch("/api/ideas", {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          id: project.id
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось удалить проект");
      }

      setProjects((current) =>
        current.filter((item) => item.id !== project.id)
      );
    } catch (error) {
      console.error("Ошибка удаления:", error);
      window.alert(
        error instanceof Error
          ? error.message
          : "Не удалось удалить проект"
      );
    }
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("ru-RU", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (isPending || !isLoaded) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-violet-200 border-t-violet-600" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Заголовок */}
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">
            <FolderOpen size={16} />
            Рабочее пространство
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-gray-900">
            Мои проекты
          </h1>

          <p className="mt-2 text-sm text-gray-500">
            Все твои идеи, разработки и опубликованные проекты в одном месте.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-violet-600 px-5 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700"
        >
          <Plus size={18} />
          Создать идею
        </Link>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Всего проектов
            </span>
            <FolderOpen className="text-violet-500" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {projects.length}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Опубликовано
            </span>
            <Sparkles className="text-emerald-500" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {publishedCount}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-sm text-gray-500">
              Черновики
            </span>
            <FileText className="text-amber-500" size={20} />
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {draftCount}
          </p>
        </div>
      </div>

      {/* Поиск и фильтры */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-sm">
          <Search
            size={18}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Поиск проектов..."
            className="h-11 w-full rounded-xl border border-gray-200 bg-white pl-10 pr-4 text-sm outline-none transition placeholder:text-gray-400 focus:border-violet-400 focus:ring-4 focus:ring-violet-50"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto">
          {(
            [
              { id: "all", label: "Все проекты" },
              { id: "published", label: "Опубликованные" },
              { id: "draft", label: "Черновики" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              onClick={() => setFilter(item.id)}
              className={`whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                filter === item.id
                  ? "bg-violet-600 text-white shadow-sm"
                  : "bg-white text-gray-500 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Список проектов */}
      {filteredProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
          {filteredProjects.map((project) => {
            const isPublished = project.status === "published";

            const projectUrl = isPublished
              ? `/ideas/${project.id}`
              : `/create?draftId=${project.id}`;

            return (
              <article
                key={project.id}
                className="group flex min-h-[260px] flex-col rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg hover:shadow-violet-100/40"
              >
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                      isPublished
                        ? "bg-emerald-50 text-emerald-600"
                        : "bg-violet-50 text-violet-600"
                    }`}
                  >
                    {isPublished ? (
                      <Sparkles size={20} />
                    ) : (
                      <FileText size={20} />
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        isPublished
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {isPublished ? "Опубликован" : "Черновик"}
                    </span>

                    <button
                      onClick={() => handleDelete(project)}
                      title="Удалить проект"
                      className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition hover:bg-red-50 hover:text-red-500"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="mt-5 flex-1">
                  <h2 className="line-clamp-2 text-lg font-bold text-gray-900 transition group-hover:text-violet-700">
                    {project.title || "Новая идея"}
                  </h2>

                  <p className="mt-2 line-clamp-3 text-sm leading-6 text-gray-500">
                    {project.description || "Описание проекта пока не заполнено."}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.category && (
                      <span className="rounded-lg bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                        {project.category}
                      </span>
                    )}

                    {project.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-medium text-violet-600"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4">
                  <div className="flex items-center gap-1.5 text-xs text-gray-400">
                    <Clock3 size={14} />
                    {formatDate(project.updatedAt)}
                  </div>

                  <Link
                    href={projectUrl}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-violet-600 transition hover:text-violet-800"
                  >
                    {isPublished ? "Открыть проект" : "Продолжить"}
                    <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-200 bg-white px-6 text-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
            <FolderOpen size={28} />
          </div>

          <h2 className="mt-5 text-lg font-bold text-gray-900">
            {projects.length === 0
              ? "Здесь пока пусто"
              : "Проекты не найдены"}
          </h2>

          <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
            {projects.length === 0
              ? "Создай свою первую идею. Она появится здесь автоматически."
              : "Попробуй изменить поисковый запрос или выбранный фильтр."}
          </p>

          {projects.length === 0 && (
            <Link
              href="/create"
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-violet-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-violet-700"
            >
              <Plus size={17} />
              Создать первый проект
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
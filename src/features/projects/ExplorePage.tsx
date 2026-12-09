"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowDownWideNarrow,
  ArrowRight,
  Compass,
  Search,
  SlidersHorizontal,
  Sparkles,
  ChevronDown,
  X
} from "lucide-react";
import { ProjectGrid } from "./ProjectGrid";
import type { Project, ProjectCategory } from "@/types/project";

interface ExplorePageProps {
  initialCategory?: string;
}

type SortOption = "score" | "popular" | "newest";

const categories: Array<ProjectCategory | "Все направления"> = [
  "Все направления",
  "Технологии",
  "Образование",
  "Еда и сервис",
  "Социальные проекты",
  "Здоровье",
  "Финансы",
  "Городская среда",
  "Культура",
  "Спорт",
  "Туризм",
  "Другое"
];

const sortOptions: Array<{
  value: SortOption;
  label: string;
}> = [
  {
    value: "score",
    label: "По потенциалу"
  },
  {
    value: "popular",
    label: "По популярности"
  },
  {
    value: "newest",
    label: "Сначала новые"
  }
];

function formatPublishedDate(date: string) {
  return new Date(date).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });
}

function convertIdeaToProject(idea: {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: string[];
  publicationImages: string[];
  publishedAt: string | null;
  createdAt: string;
  updatedAt: string;
  user: {
    name: string;
    image: string | null;
  };
  score: number | null;
}): Project {
  const publishedDate =
    idea.publishedAt ?? idea.updatedAt;

  return {
    id: `community-${idea.id}`,
    engagementId: idea.id,
    title: idea.title || "Новая идея",
    description: idea.description || "Описание пока не добавлено.",
    category: idea.category as ProjectCategory,
    score: idea.score ?? 0,
    author: idea.user?.name || "Автор проекта",
    authorAvatar: idea.user?.image ?? undefined,
    authorInitials: idea.user?.name
      ? idea.user.name
          .split(" ")
          .slice(0, 2)
          .map((part) => part[0])
          .join("")
          .toUpperCase()
      : "А",
    publishedAt: formatPublishedDate(publishedDate),
    likes: 0,
    comments: 0,
    tags: idea.tags ?? [],
    publicationImages: idea.publicationImages ?? [],
    gradient: "#C9B8FF",
    isUserProject: true,
    href: `/ideas/${idea.id}`,
    createdAt: idea.createdAt
  };
}

export function ExplorePage({
  initialCategory = ""
}: ExplorePageProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<string>(
      categories.includes(initialCategory as ProjectCategory)
        ? initialCategory
        : "Все направления"
    );

  const [sortBy, setSortBy] = useState<SortOption>("score");
  const [communityProjects, setCommunityProjects] = useState<Project[]>([]);
  const [isSortOpen, setIsSortOpen] = useState(false);

  useEffect(() => {
    let isMounted = true;

    async function loadCommunityProjects() {
      try {
        const response = await fetch("/api/projects");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Не удалось загрузить проекты");
        }

        if (isMounted) {
          const projects = data.projects.map(convertIdeaToProject);
          setCommunityProjects(projects);
        }
      } catch (error) {
        console.error("Ошибка загрузки проектов:", error);
      }
    }

    loadCommunityProjects();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const validCategory = categories.includes(
      initialCategory as ProjectCategory
    );

    setSelectedCategory(
      validCategory ? initialCategory : "Все направления"
    );
  }, [initialCategory]);

  const filteredProjects = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();
    const allProjects = [...communityProjects];

    const filtered = allProjects.filter((project) => {
      const matchesCategory =
        selectedCategory === "Все направления" ||
        project.category === selectedCategory;

      const searchableText = [
        project.title,
        project.description,
        project.category,
        project.author,
        ...project.tags
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalizedSearch ||
        searchableText.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });

    switch (sortBy) {
      case "score":
        return filtered.sort((a, b) => b.score - a.score);

      case "popular":
        return filtered.sort((a, b) => b.likes - a.likes);

      case "newest":
        return filtered.sort((a, b) => {
          const dateA = new Date(a.createdAt ?? 0).getTime();
          const dateB = new Date(b.createdAt ?? 0).getTime();

          return dateB - dateA;
        });

      default:
        return filtered;
    }
  }, [search, selectedCategory, sortBy, communityProjects]);

  const hasActiveFilters =
    search.trim().length > 0 ||
    selectedCategory !== "Все направления";

  function resetFilters() {
    setSearch("");
    setSelectedCategory("Все направления");
    setSortBy("score");
  }

  return (
    <div className="page-container space-y-8">
      <section className="relative overflow-hidden rounded-[26px] border border-[#E9E2FF] bg-gradient-to-br from-[#F5F1FF] via-[#F9F8FF] to-[#EEF6FF] p-7 sm:p-10">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#C9B8FF]/30 blur-[70px]" />

        <div className="relative max-w-2xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E4D9FF] bg-white/80 px-3 py-1.5">
            <Compass size={14} className="text-[#7655E8]" />
            <span className="text-[14px] font-semibold text-[#7655E8]">
              КАТАЛОГ ПРОЕКТОВ
            </span>
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#242136] sm:text-[38px]">
            Исследуй новые идеи
          </h1>

          <p className="mt-3 max-w-xl text-[18px] leading-[1.9] text-[#858397] sm:text-[16px]">
            Открывай интересные задумки, изучай перспективные
            проекты и находи возможности для собственного развития.
          </p>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <div className="flex items-center gap-2 text-[14px] text-[#77738F]">
              <Sparkles size={15} className="text-[#8B68E8]" />
              <span>Идеи от сообщества</span>
            </div>

            <div className="h-1 w-1 rounded-full bg-[#C5C1D2]" />

            <div className="text-[14px] text-[#77738F]">
              {communityProjects.length} проектов в каталоге
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col gap-3 lg:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 transition-colors duration-200 ${
                search.trim()
                  ? "text-black"
                  : "text-[#A3A2B3]"
              }`}
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Поиск по названию, описанию или тегам..."
              className="input-field h-[48px] w-full pr-12 text-[16px]"
              style={{ paddingLeft: "40px" }}
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-[#A3A2B3] transition hover:bg-[#F1EDFF] hover:text-[#7655E8]"
                aria-label="Очистить поиск"
              >
                <X size={15} />
              </button>
            )}
          </div>

          <div className="relative w-full lg:w-[220px]">
            <button
              type="button"
              onClick={() => setIsSortOpen((prev) => !prev)}
              className={`
                flex h-[48px] w-full items-center justify-between
                rounded-xl border bg-white px-3.5
                transition-all duration-200
                ${
                  isSortOpen
                    ? "border-[#BBA9F2] shadow-[0_0_0_3px_rgba(118,85,232,0.08)]"
                    : "border-[#E9E5F3] hover:border-[#D6CCF5] hover:shadow-[0_4px_14px_rgba(49,36,100,0.05)]"
                }
              `}
              aria-expanded={isSortOpen}
              aria-label="Сортировка проектов"
            >
              <span className="flex items-center gap-2.5">
                <ArrowDownWideNarrow
                  size={17}
                  className="text-[#8B68E8]"
                />

                <span className="text-[14px] font-semibold text-[#454258]">
                  {sortOptions.find((option) => option.value === sortBy)?.label}
                </span>
              </span>

              <ChevronDown
                size={15}
                className={`text-[#9291A3] transition-transform duration-200 ${
                  isSortOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isSortOpen && (
              <>
                <button
                  type="button"
                  aria-label="Закрыть список сортировки"
                  className="fixed inset-0 z-20 cursor-default"
                  onClick={() => setIsSortOpen(false)}
                />

                <div className="absolute right-0 top-[56px] z-30 w-full overflow-hidden rounded-xl border border-[#E9E2F7] bg-white p-1.5 shadow-[0_12px_35px_rgba(49,36,100,0.12)]">
                  {sortOptions.map((option) => {
                    const isActive = sortBy === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => {
                          setSortBy(option.value);
                          setIsSortOpen(false);
                        }}
                        className={`
                          flex w-full items-center justify-between
                          rounded-lg px-3 py-3 text-left
                          text-[14px] font-medium transition-all
                          ${
                            isActive
                              ? "bg-[#F3EFFF] text-[#7655E8]"
                              : "text-[#625F75] hover:bg-[#F8F6FF] hover:text-[#7655E8]"
                          }
                        `}
                      >
                        {option.label}

                        {isActive && (
                          <span className="h-1.5 w-1.5 rounded-full bg-[#7655E8]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        <div>
          <div className="mb-3 flex items-center gap-2">
            <SlidersHorizontal
              size={15}
              className="text-[#9291A3]"
            />

            <span className="text-[16px] font-semibold text-[#555267]">
              Направления
            </span>
          </div>

          <div className="flex flex-wrap gap-2">
            {categories.map((category) => {
              const isActive = selectedCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={`
                    rounded-xl border px-3.5 py-2
                    text-[13px] font-semibold transition-all duration-200
                    ${
                      isActive
                        ? "border-[#7655E8] bg-[#7655E8] text-white shadow-[0_4px_12px_rgba(118,85,232,0.18)]"
                        : "border-[#E9E9F1] bg-white text-[#77768B] hover:border-[#D7CDF6] hover:bg-[#F8F6FF] hover:text-[#7655E8]"
                    }
                  `}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-bold text-[#242136]">
              {hasActiveFilters ? "Результаты поиска" : "Все проекты"}
            </h2>

            <p className="mt-1 text-[14px] text-[#9291A3]">
              Найдено проектов: {filteredProjects.length}
            </p>
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[14px] font-semibold text-[#7655E8] transition hover:bg-[#F1EDFF]"
            >
              <X size={13} />
              Сбросить фильтры
            </button>
          )}
        </div>

        <ProjectGrid projects={filteredProjects} />
      </section>

      <section className="flex flex-col items-start justify-between gap-5 rounded-[22px] border border-[#E9E2FF] bg-gradient-to-r from-[#F4F0FF] to-[#EFF6FF] p-6 sm:flex-row sm:items-center sm:p-8">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Sparkles size={15} className="text-[#7655E8]" />
            <span className="text-[12px] font-bold uppercase tracking-wider text-[#7655E8]">
              Твоя очередь
            </span>
          </div>

          <h2 className="text-lg font-bold text-[#29243F]">
            Не нашёл нужную идею?
          </h2>

          <p className="mt-1 text-[14px] text-[#85809D]">
            Создай собственный проект и предложи его сообществу.
          </p>
        </div>

        <Link href="/create" className="btn-primary shrink-0">
          Создать идею
          <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  );
}
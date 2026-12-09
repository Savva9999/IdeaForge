"use client"
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Heart,
  MessageCircle,
  Sparkles,
  TrendingUp,
  X
} from "lucide-react";

import type { Project } from "@/types/project";

interface ProjectCardProps {
  project: Project;
  featured?: boolean;
}

const categoryStyles: Record<string, string> = {
  "Технологии": "bg-blue-50 text-blue-600 border-blue-100",
  "Образование": "bg-violet-50 text-violet-600 border-violet-100",
  "Еда и сервис": "bg-orange-50 text-orange-600 border-orange-100",
  "Социальные проекты": "bg-pink-50 text-pink-600 border-pink-100",
  "Здоровье": "bg-emerald-50 text-emerald-600 border-emerald-100",
  "Финансы": "bg-amber-50 text-amber-600 border-amber-100",
  "Городская среда": "bg-cyan-50 text-cyan-600 border-cyan-100",
  "Культура": "bg-fuchsia-50 text-fuchsia-600 border-fuchsia-100",
  "Спорт": "bg-lime-50 text-lime-700 border-lime-100",
  "Туризм": "bg-teal-50 text-teal-600 border-teal-100",
  "Другое": "bg-slate-50 text-slate-600 border-slate-100"
};

function getScoreColor(score: number) {
  if (score >= 85) return "text-emerald-600";
  if (score >= 70) return "text-violet-600";
  if (score >= 50) return "text-amber-600";

  return "text-rose-600";
}

function getScoreLabel(score: number) {
  if (score >= 90) return "Отличный потенциал";
  if (score >= 80) return "Высокий потенциал";
  if (score >= 65) return "Хороший потенциал";
  if (score >= 45) return "Есть перспективы";

  return "Требует развития";
}

export function ProjectCard({
  project,
  featured = false
}: ProjectCardProps) {
  const categoryClass =
    categoryStyles[project.category] ?? categoryStyles["Другое"];

  const engagementId = project.engagementId ?? project.id;
  const [likes, setLikes] = useState(project.likes);
  const [comments, setComments] = useState(project.comments);
  const [score, setScore] = useState<number | null>(
    project.isUserProject ? null : project.score
  );
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [maxScore, setMaxScore] = useState(100);
  const [scoreLoading, setScoreLoading] = useState(
    Boolean(project.isUserProject)
  );

  useEffect(() => {
    let isMounted = true;

    async function loadEngagement() {
      try {
        const response = await fetch(
          `/api/projects/${engagementId}/like`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Не удалось загрузить статистику"
          );
        }

        if (isMounted) {
          setLikes(data.likes);
          setComments(data.comments);
        }
      } catch (error) {
        console.error("Ошибка загрузки статистики проекта:", error);
      }
    }

    loadEngagement();

    return () => {
      isMounted = false;
    };
  }, [engagementId]);

    useEffect(() => {
      if (!selectedImage) return;

      function handleKeyDown(event: KeyboardEvent) {
        if (event.key === "Escape") {
          setSelectedImage(null);
        }
      }

      window.addEventListener("keydown", handleKeyDown);

      return () => {
        window.removeEventListener("keydown", handleKeyDown);
      };
    }, [selectedImage]);

  useEffect(() => {
    if (!project.isUserProject) return;

    let isMounted = true;

    async function loadScore() {
      try {
        const response = await fetch(`/api/projects/${engagementId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Не удалось загрузить оценку");
        }

        if (isMounted) {
          setScore(data.score);
          setMaxScore(data.maxScore ?? 100);
        }
      } catch (error) {
        console.error("Ошибка загрузки оценки проекта:", error);
      } finally {
        if (isMounted) {
          setScoreLoading(false);
        }
      }
    }

    loadScore();

    return () => {
      isMounted = false;
    };
  }, [project.id, project.isUserProject]);

  return (
   <>
    <div
      className={`
        group relative flex h-full flex-col overflow-hidden
        rounded-[20px] border border-[#EAE9F1]
        bg-white p-5 transition-all duration-300
        hover:-translate-y-1 hover:border-[#D9D0F8]
        hover:shadow-[0_14px_35px_rgba(49,36,100,0.09)]
        ${featured ? "shadow-[0_5px_20px_rgba(49,36,100,0.05)]" : ""}
      `}
    >

      {project.publicationImages &&
        project.publicationImages.length > 0 && (
          <button
            type="button"
            onClick={(event) => {
              event.preventDefault();
              event.stopPropagation();
              setSelectedImage(project.publicationImages?.[0] ?? null);
            }}
            className="-mx-5 -mt-5 mb-4 flex h-[110px] w-[calc(100%+40px)] shrink-0 cursor-zoom-in overflow-hidden bg-[#F5F2FC]"
            aria-label="Открыть изображение проекта"
          >
            <img
              src={project.publicationImages[0]}
              alt={`Изображение проекта ${project.title}`}
              className="h-full w-full object-cover"
            />
          </button>
        )}
      <Link
        href={project.href ?? `/projects/${engagementId}`}
        className="relative flex flex-1 flex-col"
      >
        <div className="relative flex flex-1 flex-col">
        <div
          className="pointer-events-none absolute -right-16 -top-20 h-40 w-40 rounded-full opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-100"
          style={{ background: project.gradient }}
        />

        <div className="relative flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`rounded-lg border px-2.5 py-1 text-[12px] font-semibold ${categoryClass}`}
            >
              {project.category}
            </span>

            {featured && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-100 bg-amber-50 px-2.5 py-1 text-[12px] font-semibold text-amber-600">
                <Sparkles size={11} />
                Выбор редакции
              </span>
            )}
          </div>

          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F7F6FB] text-[#A3A2B3] transition-all duration-200 group-hover:bg-[#EEE9FF] group-hover:text-[#7655E8]">
            <ArrowUpRight size={17} />
          </div>
        </div>
      

      <div className="relative mt-3">
        <h3 className="text-[20px] font-bold tracking-tight text-[#222034] transition-colors group-hover:text-[#7655E8]">
          {project.title}
        </h3>

        <div className="relative mt-3 flex min-h-[28px] flex-wrap gap-2">
          {project.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-lg border border-[#ECEAF4] bg-[#F8F7FC] px-2.5 py-1 text-[12px] font-medium text-[#77748D] transition-colors duration-200 group-hover:border-[#E2DAFA]"
            >
              #{tag}
            </span>
          ))}
        </div>

        <p className="mt-3 line-clamp-3 min-h-[66px] text-[14px] leading-[1.8] text-[#858397]">
          {project.description}
        </p>
      </div>
      
      <div className="relative mt-auto flex items-center justify-between rounded-xl bg-[#FAF9FD] px-3.5 py-3">
        <div className="flex items-center gap-3">
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl border border-[#EAE5FB] bg-white text-[15px] font-bold shadow-sm ${
              score !== null ? getScoreColor(score) : "text-[#A3A2B3]"
            }`}
          >
            {scoreLoading ? "..." : score ?? "—"}
          </div>

          <div>
            <p className="text-[15px] font-semibold text-[#38364A]">
              Оценка качества идеи
            </p>

            <p className="mt-0.5 text-[12px] text-[#A3A2B3]">
              {score !== null
                ? getScoreLabel(score)
                : scoreLoading
                  ? "Загрузка оценки..."
                  : "Оценка пока недоступна"}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600">
          <TrendingUp size={14} />
          / {maxScore}
        </div>

        {score !== null && (
          <div className="absolute bottom-0 left-3.5 right-3.5 h-[3px] overflow-hidden rounded-full bg-[#EDEAF5]">
            <div
              className={`h-full rounded-full transition-all duration-700 ${
                score >= 85
                  ? "bg-emerald-500"
                  : score >= 70
                    ? "bg-violet-500"
                    : score >= 50
                      ? "bg-amber-500"
                      : "bg-rose-500"
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, (score / maxScore) * 100))}%`
              }}
            />
          </div>
        )}
      </div>

      <div className="relative mt-3 pt-5 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-[#E8E0FF] to-[#D8CCFF] text-[11px] font-bold text-[#7655E8] shadow-[0_0_0_1px_#E7E1F7] transition-transform duration-300 group-hover:scale-105">
            {project.authorAvatar ? (
              <img
                src={project.authorAvatar}
                alt={project.author}
                className="h-full w-full object-cover"
              />
            ) : (
              project.authorInitials
            )}
          </div>

          <div className="min-w-0">
            <p className="truncate text-[13px] font-semibold text-[#38364A] transition-colors group-hover:text-[#7655E8]">
              {project.author}
            </p>
            <p className="mt-0.5 text-[12px] text-[#A3A2B3]">
              {project.publishedAt}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-[#A3A2B3]">
          <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#9693A8] transition-colors duration-200 group-hover:text-rose-500">
            <Heart size={14} className="transition-transform duration-200 group-hover:scale-110"/>
            {likes}
          </span>

          <span className="flex items-center gap-1.5 text-[12px] font-medium text-[#9693A8] transition-colors duration-200 group-hover:text-[#7655E8]">
            <MessageCircle size={14} className="transition-transform duration-200 group-hover:scale-110"/>
            {comments}
          </span>
        </div>
      </div>
    </div>
    </Link>
  </div>

    {selectedImage && (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4"
        onClick={() => setSelectedImage(null)}
      >
        <button
          type="button"
          onClick={() => setSelectedImage(null)}
          className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          aria-label="Закрыть изображение"
        >
          <X size={22} />
        </button>

        <img
          src={selectedImage ?? ""}
          alt={`Изображение проекта ${project.title}`}
          onClick={(event) => event.stopPropagation()}
          className="max-h-[90vh] max-w-[95vw] rounded-xl object-contain"
        />
      </div>
    )}
  </>
  );
}
"use client";
import { useEffect, useState } from "react";
import {
  getProjectEngagement,
  subscribeToEngagement
} from "@/features/projects/project-engagement";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ProjectDiscussion } from "@/features/projects/ProjectDiscussion";
import {
  ArrowLeft,
  ArrowUpRight,
  Heart,
  MessageCircle,
  Sparkles,
  TrendingUp,
  CalendarDays,
  UserRound,
  Tag
} from "lucide-react";

import { getProjectById } from "@/services/mock/projects";

function getScoreLabel(score: number) {
  if (score >= 90) return "Отличный потенциал";
  if (score >= 80) return "Высокий потенциал";
  if (score >= 65) return "Хороший потенциал";
  if (score >= 45) return "Есть перспективы";

  return "Требует развития";
}

export default function ProjectDetailsPage() {
  const params = useParams();
  const id = params.id as string;

  const project = getProjectById(id);
  const [likes, setLikes] = useState(project?.likes ?? 0);
  const [commentsCount, setCommentsCount] = useState(project?.comments ?? 0);

  useEffect(() => {
    if (!project) return;

    const updateEngagement = () => {
        const engagement = getProjectEngagement(
        project.id,
        project.likes,
        project.comments
        );

        setLikes(engagement.likes);
        setCommentsCount(project.comments + engagement.comments.length);
    };

    updateEngagement();

    return subscribeToEngagement(updateEngagement);
  }, [project]);

  if (!project) {
    return (
      <div className="page-container flex min-h-[60vh] flex-col items-center justify-center text-center">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
          <Sparkles size={28} />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-gray-900">
          Проект не найден
        </h1>

        <p className="mt-2 text-sm text-gray-500">
          Возможно, проект был удалён или ссылка устарела.
        </p>

        <Link
          href="/explore"
          className="btn-primary mt-6"
        >
          Вернуться к проектам
        </Link>
      </div>
    );
  }

  return (
    <div className="page-container space-y-7">
      <Link
        href="/explore"
        className="inline-flex items-center gap-2 text-sm font-semibold text-gray-500 transition hover:text-violet-600"
      >
        <ArrowLeft size={17} />
        Назад к проектам
      </Link>

      {/* Project header */}
      <section className="relative overflow-hidden rounded-[26px] border border-[#E9E2FF] bg-gradient-to-br from-[#F5F1FF] via-[#F9F8FF] to-[#EEF6FF] p-7 sm:p-10">
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#C9B8FF]/30 blur-[70px]" />

        <div className="relative max-w-3xl">
          <div className="mb-5 flex flex-wrap items-center gap-2">
            <span className="rounded-lg border border-[#E4D9FF] bg-white/80 px-3 py-1.5 text-xs font-semibold text-[#7655E8]">
              {project.category}
            </span>

            {project.featured && (
              <span className="inline-flex items-center gap-1 rounded-lg border border-amber-100 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-600">
                <Sparkles size={13} />
                Выбор редакции
              </span>
            )}
          </div>

          <h1 className="text-3xl font-bold tracking-tight text-[#242136] sm:text-[42px]">
            {project.title}
          </h1>

          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#77738F]">
            {project.description}
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-5">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white font-bold text-violet-600 shadow-sm">
                {project.authorInitials}
              </div>

              <div>
                <p className="text-xs font-semibold text-[#38364A]">
                  {project.author}
                </p>
                <p className="text-[10px] text-[#9291A3]">
                  Автор проекта
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#77738F]">
              <CalendarDays size={15} />
              {project.publishedAt}
            </div>
          </div>
        </div>
      </section>

      {/* Project statistics */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <TrendingUp size={17} />
            <span className="text-xs font-medium">
              Потенциал идеи
            </span>
          </div>

          <div className="mt-3 flex items-end gap-2">
            <span className="text-3xl font-bold text-violet-600">
              {project.score}
            </span>
            <span className="mb-1 text-sm text-gray-400">/ 100</span>
          </div>

          <p className="mt-1 text-xs text-gray-500">
            {getScoreLabel(project.score)}
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <Heart size={17} />
            <span className="text-xs font-medium">
              Лайки
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {likes}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            От сообщества
          </p>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-2 text-gray-400">
            <MessageCircle size={17} />
            <span className="text-xs font-medium">
              Комментарии
            </span>
          </div>

          <p className="mt-3 text-3xl font-bold text-gray-900">
            {commentsCount}
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Обсуждений проекта
          </p>
        </div>
      </section>

      {/* Project information */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_300px]">
        <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
          <h2 className="text-xl font-bold text-gray-900">
            О проекте
          </h2>

          <p className="mt-4 text-sm leading-8 text-gray-600">
            {project.description}
          </p>

          <div className="mt-8 border-t border-gray-100 pt-6">
            <div className="flex items-center gap-2">
              <Tag size={17} className="text-violet-500" />
              <h3 className="text-sm font-bold text-gray-900">
                Теги проекта
              </h3>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-lg bg-violet-50 px-3 py-2 text-xs font-medium text-violet-600"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>

        <aside className="h-fit rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2">
            <UserRound size={18} className="text-violet-500" />
            <h3 className="text-sm font-bold text-gray-900">
              Автор проекта
            </h3>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-violet-100 to-indigo-100 text-sm font-bold text-violet-600">
              {project.authorInitials}
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-900">
                {project.author}
              </p>
              <p className="text-xs text-gray-400">
                Участник сообщества
              </p>
            </div>
          </div>

          <div className="mt-6 border-t border-gray-100 pt-5">
            <p className="text-xs leading-6 text-gray-500">
              Этот проект представлен в демонстрационном каталоге IdeaForge.
            </p>
          </div>
        </aside>
      </section>
    
      <ProjectDiscussion
        projectId={project.id}
        initialLikes={project.likes}
        initialComments={project.comments}
      />

      {/* Back button */}
      <div className="flex justify-center pb-5">
        <Link
          href="/explore"
          className="btn-primary"
        >
          Другие проекты
          <ArrowUpRight size={16} />
        </Link>
      </div>
    </div>
  );
}
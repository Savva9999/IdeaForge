import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  FolderKanban,
  Lightbulb,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  Zap
} from "lucide-react";

import { ProjectGrid } from "@/features/projects/ProjectGrid";
import { prisma } from "@/lib/prisma";
import type { ProjectCategory } from "@/types/project";

const [
  totalProjects,
  totalUsers,
  activeProjects,
  newProjects
] = await Promise.all([
  prisma.ideaProject.count({
    where: { status: "published" }
  }),

  prisma.user.count(),

  prisma.ideaProject.count({
    where: {
      status: "published",
      updatedAt: {
        gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
      }
    }
  }),

  prisma.ideaProject.count({
    where: {
      status: "published",
      publishedAt: {
        gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)
      }
    }
  })
]);

const stats = [
  {
    label: "Опубликовано идей",
    value: totalProjects.toLocaleString("ru-RU"),
    change: "Всего опубликовано",
    icon: Lightbulb,
    iconStyle: "bg-violet-50 text-violet-600"
  },
  {
    label: "Участников сообщества",
    value: totalUsers.toLocaleString("ru-RU"),
    change: "Зарегистрировано",
    icon: Users,
    iconStyle: "bg-blue-50 text-blue-600"
  },
  {
    label: "Активных проектов",
    value: activeProjects.toLocaleString("ru-RU"),
    change: "Обновлялись за 30 дней",
    icon: FolderKanban,
    iconStyle: "bg-emerald-50 text-emerald-600"
  },
  {
    label: "Новых возможностей",
    value: newProjects.toLocaleString("ru-RU"),
    change: "Опубликовано за 7 дней",
    icon: Zap,
    iconStyle: "bg-amber-50 text-amber-600"
  }
];

const categoryDescriptions: Record<string, string> = {
  "Технологии": "IT, AI и инновации",
  "Образование": "Обучение и развитие",
  "Еда и сервис": "Новые услуги и продукты",
  "Здоровье": "Медицина и wellbeing",
  "Финансы": "Финтех и инвестиции",
  "Городская среда": "Комфортные города"
};

const categoryIcons: Record<string, string> = {
  "Технологии": "⌘",
  "Образование": "✦",
  "Еда и сервис": "◈",
  "Здоровье": "♡",
  "Финансы": "₸",
  "Городская среда": "⌂"
};

const categoryColors: Record<string, string> = {
  "Технологии": "bg-blue-50 text-blue-600",
  "Образование": "bg-violet-50 text-violet-600",
  "Еда и сервис": "bg-orange-50 text-orange-600",
  "Здоровье": "bg-emerald-50 text-emerald-600",
  "Финансы": "bg-amber-50 text-amber-600",
  "Городская среда": "bg-cyan-50 text-cyan-600"
};

const categoryCounts = await prisma.ideaProject.groupBy({
  by: ["category"],
  where: {
    status: "published"
  },
  _count: {
    id: true
  }
});

const categories = categoryCounts.map((item) => ({
  name: item.category,
  description: categoryDescriptions[item.category] ?? "Идеи и проекты сообщества",
  icon: categoryIcons[item.category] ?? "✧",
  color: categoryColors[item.category] ?? "bg-slate-50 text-slate-600",
  count: item._count.id
}));

export async function DashboardPage() {
  const databaseProjects = await prisma.ideaProject.findMany({
    where: {
      status: "published"
    },
    select: {
      id: true,
      title: true,
      description: true,
      category: true,
      tags: true,
      publicationImages: true,
      publishedAt: true,
      createdAt: true,
      updatedAt: true,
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

  const projects = databaseProjects
    .map((project) => ({
      id: project.id,
      title: project.title,
      description: project.description,
      category: project.category as ProjectCategory,
      score: project.analysis?.totalScore ?? 0,
      author: project.user.name || "Автор проекта",
      authorAvatar: project.user.image ?? undefined,
      authorInitials: project.user.name
        ? project.user.name
            .split(" ")
            .slice(0, 2)
            .map((part) => part[0])
            .join("")
            .toUpperCase()
        : "А",
      publishedAt: new Intl.DateTimeFormat("ru-RU", {
        day: "numeric",
        month: "long",
        year: "numeric"
      }).format(project.publishedAt ?? project.createdAt),
      publishedAtISO: (project.publishedAt ?? project.createdAt).toISOString(),
      likes: 0,
      comments: 0,
      tags: project.tags,
      publicationImages: project.publicationImages,
      gradient: "#C9B8FF",
      href: `/ideas/${project.id}`,
      engagementId: project.id,
      createdAt: project.createdAt.toISOString(),
      isUserProject: false
    }))
    .sort((a, b) => b.score - a.score);

  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const weeklyProjects = projects.filter((project) => {
    return new Date(project.publishedAtISO) >= weekAgo;
  });

  const featuredProject = weeklyProjects[0] ?? projects[0];

  const popularProjects = projects.filter(
    (project) => project.id !== featuredProject?.id
  );

  return (
    <div className="page-container space-y-9">

      <section className="relative overflow-hidden rounded-[28px] border border-[#E9E2FF] bg-gradient-to-br from-[#F6F2FF] via-[#F8F7FF] to-[#EEF6FF] px-6 py-9 sm:px-10 sm:py-12 lg:px-12">
        <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#C9B8FF]/30 blur-[75px]" />
        <div className="pointer-events-none absolute -bottom-32 right-[25%] h-72 w-72 rounded-full bg-[#A9D9FF]/30 blur-[80px]" />

        <div className="relative grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">

          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E4D9FF] bg-white/80 px-3.5 py-2 shadow-sm">
              <Sparkles size={14} className="text-[#7655E8]" />
              <span className="text-[11px] font-semibold text-[#7655E8]">
                Пространство для новых возможностей
              </span>
            </div>

            <h1 className="text-3xl font-bold leading-[1.2] tracking-[-0.045em] text-[#201C35] sm:text-4xl lg:text-[46px]">
              Твоя следующая
              <br />
              большая идея
              <span className="bg-gradient-to-r from-[#9675F4] to-[#5D8DEB] bg-clip-text text-transparent">
                {" "}начинается здесь.
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-[13px] leading-[1.9] text-[#77738F] sm:text-[14px]">
              Публикуй идеи, исследуй перспективные проекты,
              получай обратную связь и находи людей, готовых
              воплощать задумки в жизнь.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/create"
                className="btn-primary"
              >
                <Plus size={17} />
                Создать идею
                <ArrowRight size={15} />
              </Link>

              <Link
                href="/explore"
                className="btn-secondary"
              >
                <Compass size={16} />
                Исследовать проекты
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
              <div className="flex items-center gap-2">
                <div className="flex -space-x-2">
                  {["А", "М", "Д", "Е"].map((letter, index) => (
                    <div
                      key={letter}
                      className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-white text-[9px] font-bold text-white ${
                        [
                          "bg-violet-400",
                          "bg-blue-400",
                          "bg-emerald-400",
                          "bg-orange-400"
                        ][index]
                      }`}
                    >
                      {letter}
                    </div>
                  ))}
                </div>

                <span className="text-[10px] text-[#85809D]">
                  Сообщество создателей
                </span>
              </div>

              <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#77738F]">
                <TrendingUp size={14} className="text-emerald-500" />
                Идеи становятся проектами
              </div>
            </div>
          </div>

          {/* Visual composition */}
          <div className="relative hidden h-[290px] items-center justify-center lg:flex">
            <div className="absolute h-[245px] w-[245px] rounded-full border border-[#DCD0FF] opacity-70" />
            <div className="absolute h-[190px] w-[190px] rounded-full border border-dashed border-[#CFC1FA]" />
            <div className="absolute h-[135px] w-[135px] rounded-full bg-gradient-to-br from-[#DCD0FF] to-[#E7F1FF] opacity-70 blur-xl" />

            <div className="relative flex h-28 w-28 items-center justify-center rounded-[30px] bg-gradient-to-br from-[#9877F4] to-[#6548D5] text-white shadow-[0_20px_55px_rgba(118,85,232,0.3)]">
              <Lightbulb size={49} strokeWidth={1.5} />
              <div className="absolute -right-3 -top-3 flex h-9 w-9 items-center justify-center rounded-xl border-4 border-[#F5F2FF] bg-white text-[#7655E8]">
                <Sparkles size={17} />
              </div>
            </div>

            <div className="absolute left-4 top-9 flex items-center gap-2 rounded-xl border border-white bg-white/90 px-3 py-2.5 shadow-lg">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                <TrendingUp size={16} />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-[#302D43]">
                  {featuredProject ? "Лучшая идея сообщества" : "Ожидаем первую идею"}
                </p>

                <p className="text-[9px] text-[#A3A2B3]">
                  {featuredProject
                    ? `${featuredProject.score} / 100`
                    : "Оценка появится после публикации"}
                </p>
              </div>
            </div>

            <div className="absolute bottom-8 right-0 flex items-center gap-2 rounded-xl border border-white bg-white/90 px-3 py-2.5 shadow-lg">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                <Users size={16} />
              </div>
              <div>
                <p className="text-[10px] font-semibold text-[#302D43]">
                  Найди команду
                </p>
                <p className="text-[9px] text-[#A3A2B3]">
                  Вместе проще
                </p>
              </div>
            </div>

            <div className="absolute right-8 top-8 flex h-11 w-11 items-center justify-center rounded-2xl border border-white bg-white/90 text-amber-500 shadow-lg">
              <Zap size={20} />
            </div>

            <div className="absolute bottom-7 left-10 flex h-10 w-10 items-center justify-center rounded-xl border border-white bg-white/90 text-violet-500 shadow-lg">
              <Sparkles size={18} />
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-[19px] font-bold text-[#242136]">
              IdeaForge в цифрах
            </h2>
            <p className="mt-1 text-[11px] text-[#9291A3]">
              Сообщество идей и возможностей
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.label}
                className="surface-card p-5"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconStyle}`}>
                    <Icon size={19} />
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="text-[#C2C0CF]"
                  />
                </div>

                <p className="mt-5 text-[11px] font-medium text-[#9291A3]">
                  {stat.label}
                </p>

                <div className="mt-1 flex flex-wrap items-end justify-between gap-2">
                  <span className="text-[25px] font-bold tracking-tight text-[#242136]">
                    {stat.value}
                  </span>

                  <span className="mb-1 text-[9px] font-medium text-emerald-600">
                    {stat.change}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {featuredProject && (
        <section>
          <div className="mb-5 flex items-center justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Sparkles size={17} className="text-[#8B68E8]" />
                <h2 className="text-[19px] font-bold text-[#242136]">
                  Идея недели
                </h2>
              </div>

              <p className="mt-1 text-[11px] text-[#9291A3]">
                Проект, заслуживающий особого внимания
              </p>
            </div>

            <Link
              href="/explore"
              className="hidden items-center gap-1.5 text-[11px] font-semibold text-[#7655E8] transition hover:gap-2.5 sm:flex"
            >
              Все идеи
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="overflow-hidden rounded-[22px] border border-[#E9E2FF] bg-white shadow-[0_5px_24px_rgba(49,36,100,0.05)]">
            <div className="grid lg:grid-cols-[1fr_270px]">
              <div className="p-6 sm:p-8">
                <div className="mb-5 flex flex-wrap items-center gap-2">
                  <span className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-1.5 text-[10px] font-semibold text-amber-600">
                    <Sparkles size={11} className="mr-1 inline" />
                    Выбор редакции
                  </span>

                  <span className="rounded-lg bg-violet-50 px-3 py-1.5 text-[10px] font-semibold text-violet-600">
                    {featuredProject.category}
                  </span>
                </div>

                <h3 className="text-2xl font-bold tracking-tight text-[#242136] sm:text-3xl">
                  {featuredProject.title}
                </h3>

                <p className="mt-3 max-w-2xl text-[12px] leading-[1.9] text-[#858397]">
                  {featuredProject.description}
                </p>

                <div className="mt-5 flex flex-wrap gap-2">
                  {featuredProject.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg bg-[#F5F4F9] px-3 py-1.5 text-[10px] font-medium text-[#858397]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#E8E0FF] to-[#D8CCFF] text-[12px] font-bold text-[#7655E8]">
                      {featuredProject.authorAvatar ? (
                        <img
                          src={featuredProject.authorAvatar}
                          alt={featuredProject.author}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        featuredProject.authorInitials
                      )}
                    </div>

                    <div>
                      <p className="text-[12px] font-semibold text-[#38364A]">
                        {featuredProject.author}
                      </p>
                      <p className="text-[10px] text-[#A3A2B3]">
                        Автор идеи
                      </p>
                    </div>
                  </div>

                  <Link
                    href={featuredProject.href ?? `/ideas/${featuredProject.id}`}
                    className="btn-primary"
                  >
                    Подробнее
                    <ArrowRight size={15} />
                  </Link>
                </div>
              </div>

              <div className="relative flex min-h-[190px] flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#F1ECFF] via-[#F6F3FF] to-[#EAF4FF] p-6">
                <div className="absolute h-48 w-48 rounded-full border border-[#D8CDF8]" />
                <div className="absolute h-36 w-36 rounded-full border border-dashed border-[#CFC2F4]" />

                <div className="relative flex h-24 w-24 items-center justify-center rounded-[26px] border border-white bg-white/80 text-[#7655E8] shadow-[0_12px_35px_rgba(118,85,232,0.12)]">
                  <Lightbulb size={42} strokeWidth={1.5} />
                </div>

                <div className="relative mt-5 text-center">
                  <p className="text-[10px] font-medium text-[#9291A3]">
                    Оценка потенциала
                  </p>

                  <p className="mt-1 text-3xl font-bold tracking-tight text-[#7655E8]">
                    {featuredProject.score}
                    <span className="text-sm text-[#A3A2B3]">/100</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="text-[19px] font-bold text-[#242136]">
              Исследуй направления
            </h2>
            <p className="mt-1 text-[11px] text-[#9291A3]">
              Найди идеи в интересующей тебя сфере
            </p>
          </div>

          <Link
            href="/explore"
            className="flex items-center gap-1.5 text-[11px] font-semibold text-[#7655E8] transition hover:gap-2.5"
          >
            Все категории
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((category) => (
            <Link
              key={category.name}
              href={`/explore?category=${encodeURIComponent(category.name)}`}
              className="group flex items-center gap-4 rounded-[17px] border border-[#EAE9F1] bg-white p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#DCD2FA] hover:shadow-md"
            >
              <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] text-xl font-semibold ${category.color}`}>
                {category.icon}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="text-[12px] font-bold text-[#343147] transition-colors group-hover:text-[#7655E8]">
                  {category.name}
                </h3>

                <p className="mt-0.5 text-[10px] text-[#9291A3]">
                  {category.description}
                </p>

                <p className="mt-1.5 text-[10px] font-medium text-[#A3A2B3]">
                  {category.count} идей
                </p>
              </div>

              <ArrowUpRight
                size={17}
                className="shrink-0 text-[#C2C0CF] transition-all group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-[#7655E8]"
              />
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-5 flex items-end justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TrendingUp size={18} className="text-[#7655E8]" />

              <h2 className="text-[19px] font-bold text-[#242136]">
                Перспективные идеи
              </h2>
            </div>

            <p className="mt-1 text-[11px] text-[#9291A3]">
              Проекты с высоким потенциалом
            </p>
          </div>

          <Link
            href="/explore"
            className="flex items-center gap-1.5 text-[11px] font-semibold text-[#7655E8] transition hover:gap-2.5"
          >
            Смотреть все
            <ArrowRight size={14} />
          </Link>
        </div>

        {popularProjects.length > 0 ? (
          <ProjectGrid projects={popularProjects} />
        ) : (
          <div className="rounded-[20px] border border-dashed border-[#DDD6F3] bg-white px-6 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2EDFF] text-[#7655E8]">
              <Lightbulb size={26} />
            </div>

            <h3 className="mt-4 text-[15px] font-bold text-[#302D43]">
              Пока нет других опубликованных идей
            </h3>

            <p className="mx-auto mt-2 max-w-md text-[11px] leading-relaxed text-[#9291A3]">
              Поделись своей задумкой с сообществом — возможно,
              именно она станет первой в этом разделе.
            </p>

            <Link href="/create" className="btn-primary mt-5 inline-flex">
              <Plus size={16} />
              Создать идею
            </Link>
          </div>
        )}
      </section>

      <section className="relative overflow-hidden rounded-[22px] border border-[#E6DEFF] bg-gradient-to-r from-[#F2EDFF] to-[#EDF5FF] p-6 sm:p-8">
        <div className="absolute -right-16 -top-24 h-56 w-56 rounded-full bg-[#C8B5FF]/30 blur-[60px]" />

        <div className="relative flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2">
              <Sparkles size={16} className="text-[#7655E8]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#7655E8]">
                Твой следующий шаг
              </span>
            </div>

            <h2 className="text-xl font-bold tracking-tight text-[#29243F] sm:text-2xl">
              Есть идея? Поделись ею с миром.
            </h2>

            <p className="mt-2 max-w-xl text-[11px] leading-relaxed text-[#85809D]">
              Возможно, именно твоя задумка станет следующим
              интересным проектом сообщества.
            </p>
          </div>

          <Link
            href="/create"
            className="btn-primary shrink-0"
          >
            <Plus size={17} />
            Опубликовать идею
            <ArrowRight size={15} />
          </Link>
        </div>
      </section>

    </div>
  );
}
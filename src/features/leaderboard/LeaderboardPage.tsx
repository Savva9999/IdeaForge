"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Award,
  Crown,
  Flame,
  Medal,
  Sparkles,
  Trophy,
  Zap,
  Target,
  Users,
  Lightbulb,
  ArrowUpRight,
  Star,
  Gem,
  Rocket
} from "lucide-react";

type RankingTab = "xp" | "level" | "ideas";

interface LeaderboardUser {
  id: string;
  name: string;
  image: string | null;
  xp: number;
  level: number;
  publishedIdeas: number;
}

interface LeaderboardResponse {
  users: LeaderboardUser[];
  currentUserId: string | null;
}

const tabs: { id: RankingTab; label: string }[] = [
  { id: "xp", label: "Опыт" },
  { id: "level", label: "Уровень" },
  { id: "ideas", label: "Идеи" }
];

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("") || "?";
}

function getAvatarColor(id: string) {
  const colors = [
    "from-violet-500 to-indigo-600",
    "from-blue-500 to-cyan-500",
    "from-emerald-500 to-teal-600",
    "from-orange-500 to-rose-500",
    "from-pink-500 to-fuchsia-600",
    "from-amber-500 to-orange-600"
  ];

  const hash = Array.from(id).reduce(
    (sum, char) => sum + char.charCodeAt(0),
    0
  );

  return colors[hash % colors.length];
}

function UserAvatar({
  user,
  size = "normal"
}: {
  user: LeaderboardUser;
  size?: "normal" | "large";
}) {
  const sizeClass =
    size === "large"
      ? "h-20 w-20 rounded-[1.6rem] text-xl"
      : "h-11 w-11 rounded-2xl text-sm";

  return (
    <div
      className={`flex shrink-0 items-center justify-center overflow-hidden bg-gradient-to-br ${getAvatarColor(user.id)} ${sizeClass} font-bold text-white shadow-md ring-4 ring-white`}
    >
      {user.image ? (
        <img
          src={user.image}
          alt={user.name}
          className="h-full w-full object-cover"
        />
      ) : (
        getInitials(user.name)
      )}
    </div>
  );
}

function getPositionMessage(position: number) {
  if (position === 1) {
    return {
      title: "Ты на вершине!",
      description:
        "Ты занимаешь первое место в IdeaForge. Всё сообщество видит твои достижения — продолжай вдохновлять других!",
      icon: Crown,
      color: "text-amber-500",
      label: "ЛИДЕР СООБЩЕСТВА"
    };
  }

  if (position <= 3) {
    return {
      title: "Ты среди лучших!",
      description:
        "Ты уже в тройке сильнейших участников. Совсем немного отделяет тебя от первой позиции!",
      icon: Trophy,
      color: "text-violet-500",
      label: "ЭЛИТА IDEAFORGE"
    };
  }

  if (position <= 10) {
    return {
      title: "До вершины рукой подать!",
      description:
        "Ты уже вошёл в десятку лучших. Продолжай развивать идеи — следующая цель совсем близко!",
      icon: Flame,
      color: "text-orange-500",
      label: "ТОП-10 УЧАСТНИКОВ"
    };
  }

  if (position <= 25) {
    return {
      title: "Ты набираешь обороты!",
      description:
        "Твой путь в рейтинге продолжается. Каждый новый проект и достижение приближает тебя к лидерам!",
      icon: Rocket,
      color: "text-blue-500",
      label: "НА ПУТИ К ВЕРШИНЕ"
    };
  }

  return {
    title: "Твоё время впереди!",
    description:
      "У каждого лидера когда-то был первый шаг. Создавай проекты, получай опыт и постепенно поднимайся выше!",
    icon: Target,
    color: "text-emerald-500",
    label: "ПУТЬ НАЧИНАЕТСЯ"
  };
}

function getMetric(user: LeaderboardUser, tab: RankingTab) {
  if (tab === "level") return `${user.level} ур.`;
  if (tab === "ideas") return `${user.publishedIdeas} идей`;

  return `${user.xp.toLocaleString("ru-RU")} XP`;
}

function getMetricValue(user: LeaderboardUser, tab: RankingTab) {
  if (tab === "level") return user.level;
  if (tab === "ideas") return user.publishedIdeas;

  return user.xp;
}

function getGapText(
  currentUser: LeaderboardUser,
  nextUser: LeaderboardUser,
  tab: RankingTab
) {
  const difference =
    getMetricValue(nextUser, tab) -
    getMetricValue(currentUser, tab);

  if (difference <= 0) {
    return "Вы на одном уровне";
  }

  if (tab === "level") {
    return `Ещё ${difference} ур. до следующей позиции`;
  }

  if (tab === "ideas") {
    return `Ещё ${difference} идей до следующей позиции`;
  }

  return `Ещё ${difference.toLocaleString("ru-RU")} XP до следующей позиции`;
}

export function LeaderboardPage() {
  const [activeTab, setActiveTab] = useState<RankingTab>("xp");
  const [users, setUsers] = useState<LeaderboardUser[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLeaderboard() {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch("/api/leaderboard", {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error("Не удалось загрузить рейтинг участников");
        }

        const data: LeaderboardResponse = await response.json();

        if (!isMounted) return;

        setUsers(data.users);
        setCurrentUserId(data.currentUserId);
      } catch (err) {
        if (!isMounted) return;

        setError(
          err instanceof Error
            ? err.message
            : "Произошла ошибка при загрузке рейтинга"
        );
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    }

    loadLeaderboard();

    return () => {
      isMounted = false;
    };
  }, []);

  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      if (activeTab === "level") {
        return (
          b.level - a.level ||
          b.xp - a.xp ||
          b.publishedIdeas - a.publishedIdeas
        );
      }

      if (activeTab === "ideas") {
        return (
          b.publishedIdeas - a.publishedIdeas ||
          b.xp - a.xp ||
          b.level - a.level
        );
      }

      return (
        b.xp - a.xp ||
        b.level - a.level ||
        b.publishedIdeas - a.publishedIdeas
      );
    });
  }, [users, activeTab]);

  const currentUserPosition = sortedUsers.findIndex(
    (user) => user.id === currentUserId
  ) + 1;

  const currentUser = users.find(
    (user) => user.id === currentUserId
  );

  const topThree = sortedUsers.slice(0, 3);
  const remainingUsers = sortedUsers.slice(3);

  const totalXp = users.reduce((sum, user) => sum + user.xp, 0);

  const totalIdeas = users.reduce(
    (sum, user) => sum + user.publishedIdeas,
    0
  );

  const positionMessage =
    currentUserPosition > 0
      ? getPositionMessage(currentUserPosition)
      : null;

  const nextUser =
    currentUserPosition > 1
      ? sortedUsers[currentUserPosition - 2]
      : null;

  const gapText =
    currentUser && nextUser
      ? getGapText(currentUser, nextUser, activeTab)
      : null;

  if (isLoading) {
    return (
      <div className="page-container flex min-h-[400px] flex-col items-center justify-center">
        <div className="relative">
          <div className="h-14 w-14 animate-spin rounded-full border-4 border-violet-100 border-t-violet-600" />
          <Trophy
            size={21}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-violet-600"
          />
        </div>
        <p className="mt-5 text-sm font-medium text-gray-500">
          Собираем достижения сообщества...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container py-20 text-center">
        <p className="font-semibold text-rose-600">{error}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="mt-4 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
        >
          Попробовать снова
        </button>
      </div>
    );
  }

  return (
    <div className="page-container space-y-9 pb-12">
      <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-[#241443] via-[#42217B] to-[#6845C5] p-7 text-white shadow-xl shadow-violet-200/60 md:p-10">
        <div className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full border-[35px] border-white/[0.06]" />
        <div className="pointer-events-none absolute -bottom-32 right-1/4 h-72 w-72 rounded-full bg-violet-300/10 blur-3xl" />

        <div className="relative z-10 flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="max-w-xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-bold tracking-wider text-violet-100 backdrop-blur">
              <Sparkles size={14} />
              IDEAFORGE HALL OF FAME
            </div>

            <h1 className="text-3xl font-black text-violet-400 tracking-tight md:text-5xl">
              Большие идеи
              <br />
              <span className="bg-gradient-to-r from-amber-200 to-yellow-400 bg-clip-text text-transparent">
                Большие достижения
              </span>
            </h1>

            <p className="mt-4 max-w-lg text-base leading-6 text-violet-100/80">
              Здесь встречаются самые активные создатели IdeaForge.
              Создавай, развивайся и оставляй свой след в сообществе.
            </p>
          </div>

          <div className="flex h-36 w-36 shrink-0 items-center justify-center self-center rounded-full border border-white/20 bg-white/[0.08] shadow-[0_0_60px_rgba(255,255,255,0.12)] backdrop-blur md:h-44 md:w-44">
            <div className="flex h-28 w-28 items-center justify-center rounded-full border border-amber-200/30 bg-gradient-to-br from-amber-200/20 to-orange-400/10 md:h-36 md:w-36">
              <Trophy
                size={64}
                strokeWidth={1.3}
                className="text-amber-300 drop-shadow-[0_0_18px_rgba(251,191,36,0.5)] md:h-20 md:w-20"
              />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-9 grid grid-cols-3 gap-3 border-t border-white/15 pt-6">
          <div>
            <div className="flex items-center gap-2 text-violet-200">
              <Users size={20} />
              <span className="text-[12px] font-semibold uppercase tracking-wider md:text-xs">
                Участники
              </span>
            </div>
            <p className="mt-2 text-2xl text-red-200 font-extrabold md:text-3xl">
              {users.length.toLocaleString("ru-RU")}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-violet-200">
              <Lightbulb size={20} />
              <span className="text-[12px font-semibold uppercase tracking-wider md:text-xs">
                Идеи
              </span>
            </div>
            <p className="mt-2 text-2xl text-amber-100 font-extrabold md:text-3xl">
              {totalIdeas.toLocaleString("ru-RU")}
            </p>
          </div>

          <div>
            <div className="flex items-center gap-2 text-violet-200">
              <Zap size={20} />
              <span className="text-[12px] font-semibold uppercase tracking-wider md:text-xs">
                Всего XP
              </span>
            </div>
            <p className="mt-2 text-2xl text-lime-300 font-extrabold md:text-3xl">
              {totalXp.toLocaleString("ru-RU")}
            </p>
          </div>
        </div>
      </section>

      {currentUser && positionMessage && (
        <section className="relative overflow-hidden rounded-[1.8rem] border border-violet-100 bg-white p-6 shadow-sm md:p-8">
          <div className="pointer-events-none absolute -right-10 -top-10 h-48 w-48 rounded-full bg-violet-100/70 blur-3xl" />

          <div className="relative z-10">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-violet-600">
                <Sparkles size={16} />
                ТВОЙ ПУТЬ В IDEAFORGE
              </div>

              <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-bold text-violet-700">
                #{currentUserPosition} место
              </span>
            </div>

            <div className="mt-6 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-4">
                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-violet-50 ${positionMessage.color}`}>
                  <positionMessage.icon size={28} />
                </div>

                <div>
                  <p className="text-[10px] font-bold tracking-widest text-violet-500">
                    {positionMessage.label}
                  </p>

                  <h2 className="mt-1 text-2xl font-black tracking-tight text-gray-900 md:text-3xl">
                    {positionMessage.title}
                  </h2>

                  <p className="mt-2 max-w-lg text-sm leading-6 text-gray-500">
                    {positionMessage.description}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 md:min-w-[260px]">
                <div className="rounded-2xl bg-violet-50 p-4">
                  <Zap size={18} className="text-violet-600" />
                  <p className="mt-3 text-xl font-extrabold text-gray-900">
                    {currentUser.xp.toLocaleString("ru-RU")}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">Общий XP</p>
                </div>

                <div className="rounded-2xl bg-amber-50 p-4">
                  <Gem size={18} className="text-amber-500" />
                  <p className="mt-3 text-xl font-extrabold text-gray-900">
                    {currentUser.level}
                  </p>
                  <p className="mt-1 text-xs text-gray-500">Уровень</p>
                </div>
              </div>
            </div>

            {currentUserPosition === 1 ? (
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
                <Crown size={19} className="shrink-0 text-amber-500" />
                <span className="font-medium">
                  Ты сейчас занимаешь первое место. Удерживай лидерство!
                </span>
              </div>
            ) : gapText ? (
              <div className="mt-6 flex items-center gap-3 rounded-2xl bg-violet-50 px-4 py-3 text-sm text-violet-800">
                <Target size={19} className="shrink-0 text-violet-600" />
                <span className="font-medium">{gapText}</span>
              </div>
            ) : null}
          </div>
        </section>
      )}

      {!currentUser && (
        <section className="rounded-2xl border border-violet-100 bg-violet-50 p-5">
          <p className="font-semibold text-violet-900">
            Твоя история в рейтинге ещё впереди!
          </p>
          <p className="mt-1 text-sm text-violet-700">
            Войди в аккаунт, чтобы следить за своей позицией и достижениями.
          </p>
        </section>
      )}

      <section>
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="flex items-center gap-2 text-violet-600">
              <Star size={16} />
              <span className="text-xs font-bold uppercase tracking-wider">
                Лучшие создатели
              </span>
            </div>
            <h2 className="mt-2 text-2xl font-black tracking-tight text-gray-900">
              Зал славы
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Кто сегодня задаёт планку сообществу?
            </p>
          </div>

          <div className="inline-flex w-fit rounded-2xl border border-gray-200 bg-white p-1.5 shadow-sm">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
                  activeTab === tab.id
                    ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                    : "text-gray-500 hover:bg-gray-50 hover:text-gray-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {topThree.length > 0 ? (
          <div className="grid items-end gap-4 md:grid-cols-3">
            {topThree.map((user, index) => {
              const position = index + 1;
              const isFirst = position === 1;
              const isCurrentUser = user.id === currentUserId;

              return (
                <div
                  key={user.id}
                  className={`group relative overflow-hidden rounded-[1.8rem] border p-6 text-center transition-all duration-300 hover:-translate-y-2 hover:shadow-xl ${
                    isFirst
                      ? "border-amber-200 bg-gradient-to-b from-amber-50 via-white to-white shadow-lg shadow-amber-100/70 md:pb-9"
                      : position === 2
                        ? "border-gray-200 bg-gradient-to-b from-slate-50 to-white md:pb-6"
                        : "border-orange-200 bg-gradient-to-b from-orange-50 to-white md:pb-6"
                  } ${
                    isCurrentUser
                      ? "ring-2 ring-violet-500 ring-offset-2"
                      : ""
                  }`}
                >
                  {isFirst && (
                    <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-200/40 blur-2xl" />
                  )}

                  <div className="relative z-10">
                    <div className="mb-4 flex justify-center">
                      <div className="relative">
                        <div className={`rounded-[1.8rem] p-1 ${
                          isFirst
                            ? "bg-gradient-to-br from-amber-300 to-yellow-500 shadow-lg shadow-amber-200"
                            : position === 2
                              ? "bg-gradient-to-br from-slate-300 to-gray-400"
                              : "bg-gradient-to-br from-orange-300 to-amber-600"
                        }`}>
                          <div className="rounded-[1.55rem] bg-white p-1">
                            <UserAvatar user={user} size="large" />
                          </div>
                        </div>

                        <div className={`absolute -bottom-3 left-1/2 flex h-9 w-9 -translate-x-1/2 items-center justify-center rounded-xl border-2 border-white shadow-md ${
                          isFirst
                            ? "bg-gradient-to-br from-amber-300 to-yellow-500 text-white"
                            : position === 2
                              ? "bg-gradient-to-br from-slate-300 to-gray-400 text-white"
                              : "bg-gradient-to-br from-orange-400 to-amber-600 text-white"
                        }`}>
                          {isFirst ? (
                            <Crown size={19} />
                          ) : (
                            <Medal size={19} />
                          )}
                        </div>
                      </div>
                    </div>

                    <div className={`mx-auto mt-5 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold tracking-wider ${
                      isFirst
                        ? "bg-amber-100 text-amber-700"
                        : position === 2
                          ? "bg-gray-100 text-gray-600"
                          : "bg-orange-100 text-orange-700"
                    }`}>
                      {position === 1 ? "1 · ЧЕМПИОН" : `${position} · МЕСТО`}
                    </div>

                    <h3 className="mt-3 truncate text-lg font-extrabold text-gray-900">
                      {user.name}
                    </h3>

                    {isCurrentUser && (
                      <span className="mt-1 inline-block text-[10px] font-bold text-violet-600">
                        ЭТО ТЫ
                      </span>
                    )}

                    <div className="mt-5 border-t border-gray-200/70 pt-4">
                      <p className={`text-2xl font-black ${
                        isFirst ? "text-amber-600" : "text-gray-900"
                      }`}>
                        {getMetric(user, activeTab)}
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Уровень {user.level}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500">
                      <Lightbulb size={14} className="text-violet-500" />
                      {user.publishedIdeas} опубликованных идей
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-gray-200 bg-white p-12 text-center">
            <Trophy className="mx-auto text-gray-300" size={38} />
            <h3 className="mt-4 font-bold text-gray-800">
              Пока нет участников
            </h3>
            <p className="mt-1 text-sm text-gray-400">
              Здесь появятся первые лидеры сообщества.
            </p>
          </div>
        )}
      </section>

      {remainingUsers.length > 0 && (
        <section className="overflow-hidden rounded-[1.8rem] border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 md:px-7">
            <div>
              <div className="flex items-center gap-2">
                <Award size={19} className="text-violet-600" />
                <h2 className="font-extrabold text-gray-900">
                  Остальные участники
                </h2>
              </div>
              <p className="mt-1 text-xs text-gray-400">
                Каждый участник — часть сообщества
              </p>
            </div>

            <span className="rounded-full bg-gray-100 px-3 py-1.5 text-xs font-bold text-gray-500">
              {sortedUsers.length} участников
            </span>
          </div>

          <div className="divide-y divide-gray-100">
            {remainingUsers.map((user, index) => {
              const position = index + 4;
              const isCurrentUser = user.id === currentUserId;

              return (
                <div
                  key={user.id}
                  className={`group flex flex-wrap items-center gap-3 px-5 py-4 transition-colors md:px-7 ${
                    isCurrentUser
                      ? "bg-violet-50/80"
                      : "hover:bg-gray-50/80"
                  }`}
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-extrabold ${
                    isCurrentUser
                      ? "bg-violet-600 text-white"
                      : "bg-gray-100 text-gray-500 group-hover:bg-violet-100 group-hover:text-violet-700"
                  }`}>
                    {position}
                  </div>

                  <UserAvatar user={user} />

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-sm font-bold text-gray-900">
                        {user.name}
                      </p>

                      {isCurrentUser && (
                        <span className="rounded-full bg-violet-100 px-2 py-0.5 text-[10px] font-extrabold text-violet-700">
                          ТВОЙ ПРОФИЛЬ
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs text-gray-400">
                      Уровень {user.level} · {user.publishedIdeas} идей
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="text-sm font-extrabold text-gray-900">
                      {getMetric(user, activeTab)}
                    </p>
                    <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-gray-400">
                      {activeTab === "xp"
                        ? "Опыт"
                        : activeTab === "level"
                          ? "Уровень"
                          : "Проекты"}
                    </p>
                  </div>

                  <ArrowUpRight
                    size={17}
                    className="hidden text-gray-300 transition group-hover:text-violet-500 sm:block"
                  />
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section className="relative overflow-hidden rounded-[1.8rem] border border-violet-100 bg-gradient-to-r from-violet-50 via-white to-indigo-50 p-6 md:p-8">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-violet-200/30 blur-3xl" />

        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white text-violet-600 shadow-sm">
            <Flame size={28} />
          </div>

          <div>
            <h3 className="text-lg font-extrabold text-gray-900">
              Следующее большое достижение начинается с идеи
            </h3>
            <p className="mt-1 max-w-2xl text-sm leading-6 text-gray-500">
              Не гонись только за цифрами. Создавай полезные проекты,
              делись опытом и помогай другим. Настоящее лидерство
              начинается с твоего вклада.
            </p>
          </div>

          <div className="sm:ml-auto">
            <Sparkles size={30} className="text-violet-300" />
          </div>
        </div>
      </section>
    </div>
  );
}
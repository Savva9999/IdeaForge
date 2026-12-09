"use client";
import { useEffect, useState } from "react";
import type { UserGamification } from "@/types/gamification";
import { subscribeToEngagement } from "@/features/projects/project-engagement";
import { ProfileEditModal } from "@/features/profile/ProfileEditModal";
import { authClient } from "@/lib/auth-client";
import type { UserProfile } from "@/types/user";
import {
  getUserProfile,
  subscribeToProfile
} from "@/features/profile/profile-storage";
import {
  AchievementFilter,
  categoryOptions,
  rarityOptions
} from "@/features/profile/AchievementFilter";
import {
  Award,
  Shield,
  ChartNoAxesCombined,
  CheckCircle2,
  Compass,
  Crown,
  Factory,
  Flame,
  Gem,
  Handshake,
  Heart,
  Layers,
  Lightbulb,
  LockKeyhole,
  Medal,
  MessageCircle,
  MessagesSquare,
  Microscope,
  Pencil,
  Search,
  Sparkles,
  Star,
  Target,
  Telescope,
  Trophy,
  Users,
  Zap,
  LucideIcon,
} from "lucide-react";

const achievementIcons: Record<string, LucideIcon> = {
  lightbulb: Lightbulb,
  heart: Heart,
  "message-circle": MessageCircle,
  users: Users,
  sparkles: Sparkles,
  "chart-no-axes-combined": ChartNoAxesCombined,
  layers: Layers,
  factory: Factory,
  crown: Crown,
  search: Search,
  compass: Compass,
  microscope: Microscope,
  telescope: Telescope,
  "messages-square": MessagesSquare,
  star: Star,
  medal: Medal,
  handshake: Handshake,
  target: Target,
  trophy: Trophy,
  gem: Gem
};


const rarityStyles = {
  common: {
    label: "Обычное",
    icon: Shield,
    color: "text-slate-600",
    border: "border-slate-200",
    background: "bg-slate-50",
    iconBackground: "from-slate-100 to-slate-200",
    iconColor: "text-slate-600",
    progress: "bg-slate-400",
    badge: "border-slate-200 bg-slate-100 text-slate-600",
    glow: "",
    accent: "from-slate-300 to-slate-400"
  },
  rare: {
    label: "Редкое",
    icon: Star,
    color: "text-blue-700",
    border: "border-blue-200",
    background: "bg-blue-50",
    iconBackground: "from-blue-100 to-cyan-100",
    iconColor: "text-blue-600",
    progress: "bg-blue-500",
    badge: "border-blue-200 bg-blue-50 text-blue-700",
    glow: "hover:shadow-blue-100",
    accent: "from-blue-400 to-cyan-400"
  },
  epic: {
    label: "Эпическое",
    icon: Gem,
    color: "text-violet-700",
    border: "border-violet-200",
    background: "bg-violet-50",
    iconBackground: "from-violet-100 to-fuchsia-100",
    iconColor: "text-violet-600",
    progress: "bg-violet-500",
    badge: "border-violet-200 bg-violet-50 text-violet-700",
    glow: "hover:shadow-violet-200",
    accent: "from-violet-500 to-fuchsia-500"
  },
  legendary: {
    label: "Легендарное",
    icon: Crown,
    color: "text-amber-700",
    border: "border-amber-300",
    background: "bg-amber-50",
    iconBackground: "from-amber-100 via-yellow-100 to-orange-200",
    iconColor: "text-amber-600",
    progress: "bg-gradient-to-r from-amber-400 to-orange-500",
    badge: "border-amber-300 bg-gradient-to-r from-amber-50 to-orange-100 text-amber-800",
    glow: "hover:shadow-amber-200",
    accent: "from-amber-400 via-yellow-400 to-orange-500"
  }
};

const categoryStyles: Record<
  string,
  {
    label: string;
    color: string;
    background: string;
    border: string;
    icon: LucideIcon;
  }
> = {
  creator: {
    label: "Создатель",
    color: "text-violet-700",
    background: "bg-violet-50",
    border: "border-violet-200",
    icon: Lightbulb
  },
  explorer: {
    label: "Исследователь",
    color: "text-sky-700",
    background: "bg-sky-50",
    border: "border-sky-200",
    icon: Compass
  },
  social: {
    label: "Социальный",
    color: "text-rose-700",
    background: "bg-rose-50",
    border: "border-rose-200",
    icon: Users
  },
  master: {
    label: "Мастер",
    color: "text-amber-700",
    background: "bg-amber-50",
    border: "border-amber-200",
    icon: Crown
  }
};


export function ProfilePage() {
  const { data: session } = authClient.useSession();
  const [achievementCategory, setAchievementCategory] = useState("all");
  const [achievementRarity, setAchievementRarity] = useState("all");
  const [gamification, setGamification] =
    useState<UserGamification>({
      level: {
        level: 1,
        title: "Новичок",
        currentXp: 0,
        nextLevelXp: 1000,
        totalXp: 0
      },
      achievements: [],
      missions: [],
      stats: {
        publishedIdeas: 0,
        receivedLikes: 0,
        commentsWritten: 0,
        collaborations: 0
      }
    });

  const { level, achievements, missions } = gamification;

  const progress = Math.min(
    (level.currentXp / level.nextLevelXp) * 100,
    100
  );

  const unlockedAchievements = achievements.filter(
    (achievement) => achievement.unlocked
  ).length;

  const filteredAchievements = achievements.filter((achievement) => {
    const matchesCategory =
      achievementCategory === "all" ||
      achievement.category === achievementCategory;

    const matchesRarity =
      achievementRarity === "all" ||
      achievement.rarity === achievementRarity;

    return matchesCategory && matchesRarity;
  });

  const collectionProgress =
    achievements.length > 0
      ? Math.round((unlockedAchievements / achievements.length) * 100)
      : 0;

  const dailyMissions = missions.filter(
    (mission) => mission.period === "daily"
  );

  const weeklyMissions = missions.filter(
    (mission) => mission.period === "weekly"
  );

  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);

  useEffect(() => {
    const userId = session?.user?.id;

    if (!userId) {
      setProfile(null);
      setIsEditOpen(false);
      return;
    }

    const updateProfile = () => {
      setProfile(
        getUserProfile(userId, {
          name: session.user.name,
          image: session.user.image,
          email: session.user.email
        })
      );
    };

    updateProfile();

    const unsubscribeProfile = subscribeToProfile(
      userId,
      updateProfile
    );

    const unsubscribeEngagement =
      subscribeToEngagement(updateProfile);

    window.addEventListener(
      "ideaforge-projects-updated",
      updateProfile
    );

    return () => {
      unsubscribeProfile();
      unsubscribeEngagement();

      window.removeEventListener(
        "ideaforge-projects-updated",
        updateProfile
      );
    };
  }, [
    session?.user?.id,
    session?.user?.name,
    session?.user?.image,
    session?.user?.email
  ]);

  useEffect(() => {
    let isMounted = true;

    const loadGamification = async () => {
      try {
        const response = await fetch("/api/gamification", {
          cache: "no-store"
        });

        if (!response.ok) {
          throw new Error("Не удалось загрузить геймификацию");
        }

        const data: UserGamification = await response.json();

        if (isMounted) {
          setGamification(data);
        }
      } catch (error) {
        console.error("Gamification loading error:", error);
      }
    };

    void loadGamification();

    const refreshInterval = window.setInterval(() => {
      void loadGamification();
    }, 15000);

    window.addEventListener("focus", loadGamification);
    window.addEventListener("ideaforge-projects-updated", loadGamification);

    return () => {
      isMounted = false;

      window.clearInterval(refreshInterval);
      window.removeEventListener("focus", loadGamification);
      window.removeEventListener(
        "ideaforge-projects-updated",
        loadGamification
      );
    };
  }, []);

  
const statItems = [
    {
      label: "Опубликовано идей",
      value: gamification.stats.publishedIdeas,
      icon: Lightbulb,
      color: "bg-violet-50 text-violet-600"
    },
    {
      label: "Получено лайков",
      value: gamification.stats.receivedLikes,
      icon: Heart,
      color: "bg-rose-50 text-rose-500"
    },
    {
      label: "Комментариев написано",
      value: gamification.stats.commentsWritten,
      icon: MessageCircle,
      color: "bg-blue-50 text-blue-600"
    },
    {
      label: "Совместных проектов",
      value: gamification.stats.collaborations,
      icon: Users,
      color: "bg-emerald-50 text-emerald-600"
    }
  ];

  return (
    <div className="page-container space-y-8">
      {profile && (
        <section className="surface-card flex flex-col gap-5 p-6 sm:flex-row sm:items-center">
          <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-violet-100 text-2xl font-bold text-violet-700">
            {profile.avatar ? (
              <img
                src={profile.avatar}
                alt={profile.fullName}
                className="h-full w-full object-cover"
              />
            ) : (
              profile.initials
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-bold text-gray-900">
                {profile.fullName}
              </h2>

              <button
                type="button"
                onClick={() => setIsEditOpen(true)}
                className="flex items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition hover:bg-violet-100"
              >
                <Pencil size={16} />
                Редактировать
              </button>
            </div>
          </div>
        </section>
      )}

      <section className="glow-card relative overflow-hidden rounded-3xl p-7 md:p-9">
        <div className="relative z-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-center">
          <div>
            <div className="mb-5 flex items-center gap-2">
              <span className="rounded-full border border-violet-200 bg-white/80 px-3 py-1 text-xs font-semibold text-violet-700">
                ТВОЙ ТЕКУЩИЙ УРОВЕНЬ
              </span>
              <span className="flex items-center gap-1 text-xs font-medium text-amber-600">
                <Flame size={14} />
                Активный участник
              </span>
            </div>

            <div className="flex flex-wrap items-end gap-3">
              <h2 className="text-5xl font-extrabold tracking-tight text-violet-700">
                {level.level}
              </h2>
              <div className="pb-1">
                <p className="text-sm text-gray-500">Уровень</p>
                <p className="text-xl font-bold text-gray-900">
                  {level.title}
                </p>
              </div>
            </div>

            <div className="mt-7 max-w-xl">
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="font-semibold text-gray-700">
                  Прогресс уровня
                </span>
                <span className="font-semibold text-violet-700">
                  {level.currentXp} / {level.nextLevelXp} XP
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-violet-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400 transition-all"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <p className="mt-2 text-xs text-gray-500">
                Ещё {Math.max(level.nextLevelXp - level.currentXp, 0)} XP
                до следующего уровня
              </p>
            </div>
          </div>

          <div className="flex items-center justify-center">
            <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-[10px] border-violet-100 bg-white shadow-lg">
              <div className="absolute inset-[-10px] rounded-full border-[10px] border-transparent border-t-violet-500 border-r-violet-400 rotate-45" />
              <div className="text-center">
                <Zap className="mx-auto mb-1 text-violet-600" size={27} />
                <p className="text-3xl font-extrabold text-gray-900">
                  {level.totalXp.toLocaleString("ru-RU")}
                </p>
                <p className="text-xs font-medium text-gray-400">
                  Всего XP
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">Твоя активность</h2>
        </div>

        <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
          {statItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="surface-card flex items-center gap-4 p-5"
              >
                <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.color}`}>
                  <Icon size={21} />
                </div>

                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {item.value}
                  </p>
                  <p className="text-xs text-gray-500">{item.label}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
      
      <section id="achievements">
        <div className="mb-6">
          <div className="mb-1 flex items-center gap-2 text-violet-600">
            <Trophy size={18} />
            <span className="text-xs font-semibold uppercase tracking-wider">
              Game Collection
            </span>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-extrabold text-gray-900">
                Коллекция достижений
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Собирай награды, открывай новые уровни редкости и пополняй свою коллекцию
              </p>
            </div>

            <div className="rounded-2xl border border-violet-100 bg-violet-50 px-4 py-3">
              <p className="text-xs font-medium text-violet-600">
                Собрано достижений
              </p>
              <p className="mt-1 text-2xl font-extrabold text-violet-700">
                {unlockedAchievements}
                <span className="text-base font-semibold text-violet-400">
                  {" "}/ {achievements.length}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="surface-card mb-6 rounded-2xl p-5">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="text-sm font-bold text-gray-900">
                Прогресс коллекции
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Каждая награда приближает тебя к мастерству
              </p>
            </div>

            <span className="text-xl font-extrabold text-violet-700">
              {collectionProgress}%
            </span>
          </div>

          <div className="h-3 overflow-hidden rounded-full bg-gray-100">
            <div
              className="h-full rounded-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 transition-all duration-700"
              style={{ width: `${collectionProgress}%` }}
            />
          </div>
        </div>

        <div className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {(
            [
              ["common", "Обычные", "bg-slate-100 text-slate-600"],
              ["rare", "Редкие", "bg-blue-100 text-blue-600"],
              ["epic", "Эпические", "bg-violet-100 text-violet-600"],
              ["legendary", "Легендарные", "bg-amber-100 text-amber-600"]
            ] as const
          ).map(([rarity, label, color]) => {
            const total = achievements.filter(
              (item) => item.rarity === rarity
            ).length;

            const unlocked = achievements.filter(
              (item) => item.rarity === rarity && item.unlocked
            ).length;

            return (
              <div
                key={rarity}
                className="surface-card flex items-center gap-3 p-3"
              >
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${color}`}>
                  <Award size={19} />
                </div>

                <div>
                  <p className="text-xs font-bold text-gray-800">{label}</p>
                  <p className="text-xs text-gray-400">
                    {unlocked}/{total} открыто
                  </p>
                </div>
              </div>
            );
          })}
        </div>
 
        <div className="mb-5 grid gap-4 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm sm:grid-cols-2 sm:p-5">
          <AchievementFilter
            label="Категория достижений"
            type="category"
            value={achievementCategory}
            onChange={setAchievementCategory}
            options={categoryOptions}
          />

          <AchievementFilter
            label="Редкость достижения"
            type="rarity"
            value={achievementRarity}
            onChange={setAchievementRarity}
            options={rarityOptions}
          />
        </div>


        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filteredAchievements.map((achievement) => {
            const Icon = achievementIcons[achievement.icon] ?? Award;
            const rarity = rarityStyles[achievement.rarity];
            const category = categoryStyles[achievement.category] ?? categoryStyles.creator;
            const CategoryIcon = category.icon;

            const completedLevels = achievement.currentLevel ?? (
              achievement.unlocked ? achievement.tiers?.length ?? 1 : 0
            );

            const maxLevels = achievement.tiers?.length ?? 1;

            const isMaxLevel = completedLevels >= maxLevels;

            const achievementStatus = isMaxLevel
              ? "MAX"
              : completedLevels > 0
                ? `Уровень ${completedLevels}`
                : "Заблокировано";

            const achievementProgress = Math.min(
              (achievement.progress / achievement.target) * 100,
              100
            );

            return (
              <div
                key={achievement.id}
                className={`group relative overflow-hidden rounded-2xl border bg-white p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${rarity.border} ${rarity.glow} ${
                  achievement.unlocked ? "shadow-sm" : "opacity-85"
                }`}
              >
                <div className={`absolute left-0 top-0 h-1 w-full bg-gradient-to-r ${rarity.accent}`} />

                <div className="mb-5 flex items-start justify-between gap-2">
                  <div
                    className={`relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br ${rarity.iconBackground} ${rarity.iconColor} transition-transform duration-300 group-hover:scale-110`}
                  >
                    <Icon size={31} strokeWidth={1.8} />

                    {isMaxLevel && (
                      <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-emerald-500 text-white">
                        <CheckCircle2 size={14} />
                      </span>
                    )}

                    {!isMaxLevel && completedLevels === 0 && (
                      <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-gray-500 text-white">
                        <LockKeyhole size={12} />
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-extrabold shadow-sm ${rarity.badge}`}
                    >
                      <rarity.icon size={11} className="-translate-y-1/4"/>
                      {rarity.label}
                    </span>

                    <span
                      className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                        isMaxLevel
                          ? "bg-emerald-50 text-emerald-600"
                          : completedLevels > 0
                            ? "bg-violet-50 text-violet-600"
                            : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {achievementStatus}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <div className="mb-3">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-[10px] font-bold ${category.background} ${category.color} ${category.border}`}
                    >
                      <CategoryIcon size={12} />
                      {category.label}
                    </span>
                  </div>

                  <h3 className="text-base font-extrabold text-gray-900">
                    {achievement.title}
                  </h3>

                  <p className="mt-1 min-h-10 text-xs leading-5 text-gray-500">
                    {achievement.description}
                  </p>
                </div>

                <div className="mb-4">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-medium text-gray-500">
                      {achievement.unlocked ? "Выполнено" : "Прогресс"}
                    </span>

                    <span className="font-bold text-gray-700">
                      {achievement.progress}/{achievement.target}
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${rarity.progress}`}
                      style={{ width: `${achievementProgress}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                  <span className="text-xs text-gray-400">
                    {achievement.unlocked
                      ? achievement.unlockedAt ?? "Открыто"
                      : "Награда"}
                  </span>

                  <span className="flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs font-extrabold text-amber-700">
                    <Zap size={13} />
                    +{achievement.xpReward} XP
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {filteredAchievements.length === 0 && (
          <div className="surface-card py-12 text-center">
            <Trophy className="mx-auto mb-3 text-gray-300" size={36} />
            <p className="font-bold text-gray-700">
              Здесь пока нет достижений
            </p>
            <p className="mt-1 text-sm text-gray-400">
              Попробуй выбрать другую категорию или редкость
            </p>
          </div>
        )}
      </section>


      {profile && isEditOpen && session?.user?.id && (
        <ProfileEditModal
          profile={profile}
          userId={session.user.id}
          currentEmail={session.user.email ?? ""}
          onClose={() => setIsEditOpen(false)}
        />
      )}

    </div>
  );
}
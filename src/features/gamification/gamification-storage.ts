"use client";

import type {
  Achievement,
  UserGamification
} from "@/types/gamification";

import { mockUserGamification } from "@/services/mock/gamification";
import { getProfileStats } from "@/features/profile/profile-stats";

const STORAGE_KEY = "ideaforge-gamification-v2";
const UPDATE_EVENT = "ideaforge-gamification-updated";

interface GamificationStorage {
  gamification: UserGamification;
  awardedTiers: Record<string, number>;
}

function getInitialData(): GamificationStorage {
  return {
    gamification: JSON.parse(
      JSON.stringify(mockUserGamification)
    ) as UserGamification,
    awardedTiers: {}
  };
}

function readStorage(): GamificationStorage {
  if (typeof window === "undefined") {
    return getInitialData();
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return getInitialData();
    }

    const parsed = JSON.parse(saved) as GamificationStorage;

    if (!parsed.gamification || !parsed.awardedTiers) {
      return getInitialData();
    }

    return parsed;
  } catch {
    console.error("Не удалось прочитать прогресс достижений.");
    return getInitialData();
  }
}

function saveStorage(data: GamificationStorage): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function getAchievementProgress(
  achievement: Achievement,
  stats: ReturnType<typeof getProfileStats>
): number {
  const progressByAchievement: Record<string, number> = {
    "first-idea": stats.publishedIdeas,
    "idea-collector": stats.publishedIdeas,
    "idea-master": stats.publishedIdeas,
    "idea-architect": stats.publishedIdeas,

    "first-comment": stats.commentsWritten,
    communicator: stats.commentsWritten
  };

  return progressByAchievement[achievement.id] ?? achievement.progress;
}

function addXp(
  gamification: UserGamification,
  amount: number
): void {
  gamification.level.totalXp += amount;
  gamification.level.currentXp += amount;

  while (
    gamification.level.currentXp >=
    gamification.level.nextLevelXp
  ) {
    gamification.level.currentXp -=
      gamification.level.nextLevelXp;

    gamification.level.level += 1;
    gamification.level.nextLevelXp += 200;
  }
}

export function getUserGamification(): UserGamification {
  if (typeof window === "undefined") {
    return mockUserGamification;
  }

  const data = readStorage();
  const stats = getProfileStats();

  const gamification = data.gamification;
  let hasChanges = false;

  gamification.stats.publishedIdeas = stats.publishedIdeas;
  gamification.stats.commentsWritten = stats.commentsWritten;

  gamification.achievements = gamification.achievements.map(
    (achievement) => {
      const progress = getAchievementProgress(achievement, stats);
      const tiers = achievement.tiers ?? [];

      let awardedCount =
        data.awardedTiers[achievement.id] ??
        achievement.currentLevel ??
        0;

      const previousLevel = awardedCount;

      while (
        awardedCount < tiers.length &&
        progress >= tiers[awardedCount].target
      ) {
        addXp(gamification, tiers[awardedCount].xpReward);
        awardedCount += 1;
      }

      if (awardedCount !== previousLevel) {
        data.awardedTiers[achievement.id] = awardedCount;
        hasChanges = true;
      }

      const isUnlocked = awardedCount >= tiers.length;
      const nextTier = tiers[awardedCount];

      const updatedAchievement: Achievement = {
        ...achievement,
        progress,
        currentLevel: awardedCount,
        target: nextTier?.target ?? tiers[tiers.length - 1]?.target ?? 1,
        xpReward: nextTier?.xpReward ?? 0,
        unlocked: isUnlocked,
        unlockedAt:
          isUnlocked
            ? achievement.unlockedAt ?? new Date().toLocaleDateString("ru-RU")
            : undefined
      };

      if (
        achievement.progress !== updatedAchievement.progress ||
        achievement.currentLevel !== updatedAchievement.currentLevel ||
        achievement.unlocked !== updatedAchievement.unlocked
      ) {
        hasChanges = true;
      }

      return updatedAchievement;
    }
  );

  if (hasChanges) {
    data.gamification = gamification;
    saveStorage(data);
    window.dispatchEvent(new Event(UPDATE_EVENT));
  }

  return gamification;
}

export function subscribeToGamification(
  callback: () => void
): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener(UPDATE_EVENT, callback);

  return () => {
    window.removeEventListener(UPDATE_EVENT, callback);
  };
}
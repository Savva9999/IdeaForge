export interface UserLevel {
  level: number;
  title: string;
  currentXp: number;
  nextLevelXp: number;
  totalXp: number;
}

export type AchievementRarity =
  | "common"
  | "rare"
  | "epic"
  | "legendary";

export type AchievementCategory =
  | "creator"
  | "explorer"
  | "social"
  | "master";

export type AchievementType = "single" | "progressive";

export interface AchievementTier {
  level: number;
  title: string;
  target: number;
  xpReward: number;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: string;

  category: AchievementCategory;
  rarity: AchievementRarity;
  type: AchievementType;

  tiers: AchievementTier[];

  currentLevel: number;
  progress: number;

  // Для отображения текущей ступени в существующем интерфейсе
  target: number;
  xpReward: number;

  unlocked: boolean;
  unlockedAt?: string;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  progress: number;
  target: number;
  completed: boolean;
  period: "daily" | "weekly";
}

export interface UserStats {
  publishedIdeas: number;
  receivedLikes: number;
  commentsWritten: number;
  collaborations: number;
}

export interface UserGamification {
  level: UserLevel;
  achievements: Achievement[];
  missions: Mission[];
  stats: UserStats;
}
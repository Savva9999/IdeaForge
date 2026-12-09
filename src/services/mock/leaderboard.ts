export interface LeaderboardUser {
  id: string;
  name: string;
  initials: string;
  title: string;
  level: number;
  xp: number;
  publishedIdeas: number;
  change: number;
  color: string;
}

export const mockLeaderboard: LeaderboardUser[] = [
  {
    id: "1",
    name: "Александр",
    initials: "АК",
    title: "Архитектор идей",
    level: 18,
    xp: 18450,
    publishedIdeas: 24,
    change: 2,
    color: "from-amber-400 to-orange-500"
  },
  {
    id: "2",
    name: "Мария",
    initials: "МВ",
    title: "Мастер инноваций",
    level: 16,
    xp: 15920,
    publishedIdeas: 19,
    change: 1,
    color: "from-pink-400 to-rose-500"
  },
  {
    id: "3",
    name: "Дмитрий",
    initials: "ДС",
    title: "Создатель будущего",
    level: 15,
    xp: 14280,
    publishedIdeas: 17,
    change: -1,
    color: "from-blue-400 to-indigo-500"
  },
  {
    id: "4",
    name: "Екатерина",
    initials: "ЕК",
    title: "Исследователь",
    level: 12,
    xp: 11840,
    publishedIdeas: 13,
    change: 3,
    color: "from-violet-400 to-purple-600"
  },
  {
    id: "5",
    name: "Илья",
    initials: "ИС",
    title: "Стратег",
    level: 11,
    xp: 10350,
    publishedIdeas: 11,
    change: 0,
    color: "from-emerald-400 to-teal-600"
  },
  {
    id: "6",
    name: "Алина",
    initials: "АП",
    title: "Исследователь",
    level: 9,
    xp: 8640,
    publishedIdeas: 9,
    change: 2,
    color: "from-cyan-400 to-blue-500"
  },
  {
    id: "7",
    name: "Максим",
    initials: "МР",
    title: "Новатор",
    level: 8,
    xp: 7290,
    publishedIdeas: 7,
    change: -2,
    color: "from-orange-400 to-red-500"
  },
  {
    id: "8",
    name: "Ты",
    initials: "U",
    title: "Исследователь",
    level: 7,
    xp: 5680,
    publishedIdeas: 4,
    change: 4,
    color: "from-violet-500 to-indigo-600"
  }
];
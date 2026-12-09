import type {
  Achievement,
  AchievementCategory,
  AchievementRarity,
  AchievementTier,
  UserGamification
} from "@/types/gamification";

interface AchievementConfig {
  id: string;
  title: string;
  description: string;
  icon: string;
  category: AchievementCategory;
  rarity: AchievementRarity;
  tiers: AchievementTier[];
}

function createAchievement(config: AchievementConfig): Achievement {
  return {
    ...config,
    type: config.tiers.length === 1 ? "single" : "progressive",
    currentLevel: 0,
    progress: 0,
    target: config.tiers[0].target,
    xpReward: config.tiers[0].xpReward,
    unlocked: false
  };
}

const achievements: Achievement[] = [

  createAchievement({
    id: "first-idea",
    title: "Первая идея",
    description: "Опубликуйте свою первую идею",
    icon: "lightbulb",
    category: "creator",
    rarity: "common",
    tiers: [
      { level: 1, title: "Первая публикация", target: 1, xpReward: 50 }
    ]
  }),

  createAchievement({
    id: "idea-collector",
    title: "Генератор идей",
    description: "Создавайте и публикуйте новые идеи",
    icon: "layers",
    category: "creator",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Новичок", target: 5, xpReward: 30 },
      { level: 2, title: "Опытный автор", target: 15, xpReward: 50 },
      { level: 3, title: "Создатель", target: 30, xpReward: 100 },
      { level: 4, title: "Мастер идей", target: 50, xpReward: 180 },
      { level: 5, title: "Легенда", target: 100, xpReward: 300 }
    ]
  }),

  createAchievement({
    id: "no-follow-up",
    title: "Без лишних вопросов",
    description: "Публикуйте идеи, которым ИИ не потребовались дополнительные уточнения",
    icon: "sparkles",
    category: "creator",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Ясная мысль", target: 1, xpReward: 40 },
      { level: 2, title: "Чёткое описание", target: 5, xpReward: 70 },
      { level: 3, title: "Мастер формулировок", target: 10, xpReward: 120 },
      { level: 4, title: "Идеальная подача", target: 25, xpReward: 200 },
      { level: 5, title: "Безупречный автор", target: 50, xpReward: 350 }
    ]
  }),

  createAchievement({
    id: "original-author",
    title: "Автор оригинала",
    description: "Публикуйте собственные оригинальные идеи",
    icon: "crown",
    category: "creator",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Оригинал", target: 1, xpReward: 30 },
      { level: 2, title: "Автор", target: 5, xpReward: 60 },
      { level: 3, title: "Изобретатель", target: 10, xpReward: 100 },
      { level: 4, title: "Новатор", target: 20, xpReward: 180 },
      { level: 5, title: "Первооткрыватель", target: 40, xpReward: 300 }
    ]
  }),

  createAchievement({
    id: "idea-evolution",
    title: "Эволюция идеи",
    description: "Публикуйте улучшенные версии своих идей",
    icon: "factory",
    category: "creator",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Первое улучшение", target: 1, xpReward: 40 },
      { level: 2, title: "Развитие", target: 3, xpReward: 80 },
      { level: 3, title: "Преобразователь", target: 7, xpReward: 140 },
      { level: 4, title: "Архитектор идей", target: 15, xpReward: 220 },
      { level: 5, title: "Эволюционист", target: 30, xpReward: 350 }
    ]
  }),

  createAchievement({
    id: "popularity",
    title: "На вершине популярности",
    description: "Получайте лайки на своих опубликованных идеях",
    icon: "heart",
    category: "social",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Замеченный", target: 10, xpReward: 30 },
      { level: 2, title: "Популярный", target: 50, xpReward: 60 },
      { level: 3, title: "Известный", target: 150, xpReward: 120 },
      { level: 4, title: "Звезда", target: 500, xpReward: 250 },
      { level: 5, title: "Легенда сообщества", target: 1500, xpReward: 500 }
    ]
  }),

  createAchievement({
    id: "community-voice",
    title: "Голос сообщества",
    description: "Оставляйте комментарии под идеями других пользователей",
    icon: "message-circle",
    category: "social",
    rarity: "common",
    tiers: [
      { level: 1, title: "Собеседник", target: 5, xpReward: 30 },
      { level: 2, title: "Активный участник", target: 20, xpReward: 60 },
      { level: 3, title: "Коммуникатор", target: 50, xpReward: 100 },
      { level: 4, title: "Голос сообщества", target: 100, xpReward: 180 },
      { level: 5, title: "Мастер общения", target: 250, xpReward: 300 }
    ]
  }),

  createAchievement({
    id: "spotlight",
    title: "В центре внимания",
    description: "Добивайтесь популярности одной своей публикации",
    icon: "star",
    category: "social",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Замеченная идея", target: 10, xpReward: 50 },
      { level: 2, title: "Популярная идея", target: 25, xpReward: 100 },
      { level: 3, title: "Всеобщее внимание", target: 50, xpReward: 180 },
      { level: 4, title: "Звезда платформы", target: 100, xpReward: 300 },
      { level: 5, title: "Легендарная публикация", target: 250, xpReward: 500 }
    ]
  }),

  createAchievement({
    id: "discussed-idea",
    title: "Обсуждаемая идея",
    description: "Собирайте обсуждения под одной публикацией",
    icon: "messages-square",
    category: "social",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Первое обсуждение", target: 5, xpReward: 50 },
      { level: 2, title: "Дискуссия", target: 15, xpReward: 100 },
      { level: 3, title: "Активная тема", target: 30, xpReward: 180 },
      { level: 4, title: "Горячая тема", target: 50, xpReward: 300 },
      { level: 5, title: "Центр обсуждений", target: 100, xpReward: 500 }
    ]
  }),

  createAchievement({
    id: "inspirer",
    title: "Вдохновитель",
    description: "Вдохновляйте других пользователей развивать ваши идеи",
    icon: "sparkles",
    category: "social",
    rarity: "legendary",
    tiers: [
      { level: 1, title: "Вдохновение", target: 1, xpReward: 50 },
      { level: 2, title: "Мотиватор", target: 3, xpReward: 100 },
      { level: 3, title: "Источник идей", target: 5, xpReward: 180 },
      { level: 4, title: "Вдохновитель", target: 10, xpReward: 300 },
      { level: 5, title: "Создатель движения", target: 20, xpReward: 500 }
    ]
  }),

  createAchievement({
    id: "explorer",
    title: "Исследователь",
    description: "Изучайте уникальные идеи других авторов",
    icon: "search",
    category: "explorer",
    rarity: "common",
    tiers: [
      { level: 1, title: "Любопытный", target: 5, xpReward: 30 },
      { level: 2, title: "Искатель", target: 20, xpReward: 60 },
      { level: 3, title: "Исследователь", target: 50, xpReward: 100 },
      { level: 4, title: "Знаток", target: 100, xpReward: 180 },
      { level: 5, title: "Первооткрыватель", target: 250, xpReward: 300 }
    ]
  }),

  createAchievement({
    id: "curious",
    title: "Любознательный",
    description: "Исследуйте идеи в разных категориях",
    icon: "compass",
    category: "explorer",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Начинающий", target: 2, xpReward: 40 },
      { level: 2, title: "Любознательный", target: 4, xpReward: 70 },
      { level: 3, title: "Увлечённый", target: 6, xpReward: 120 },
      { level: 4, title: "Эрудит", target: 8, xpReward: 180 },
      { level: 5, title: "Универсал", target: 10, xpReward: 250 }
    ]
  }),

  createAchievement({
    id: "tracker",
    title: "Следопыт",
    description: "Знакомьтесь с проектами разных авторов",
    icon: "telescope",
    category: "explorer",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Наблюдатель", target: 5, xpReward: 40 },
      { level: 2, title: "Следопыт", target: 15, xpReward: 70 },
      { level: 3, title: "Исследователь авторов", target: 30, xpReward: 120 },
      { level: 4, title: "Знаток сообщества", target: 75, xpReward: 200 },
      { level: 5, title: "Летописец", target: 150, xpReward: 350 }
    ]
  }),

  createAchievement({
    id: "community-expert",
    title: "Знаток сообщества",
    description: "Изучайте проекты большого количества авторов",
    icon: "microscope",
    category: "explorer",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Знакомый", target: 10, xpReward: 50 },
      { level: 2, title: "Знаток", target: 30, xpReward: 100 },
      { level: 3, title: "Эксперт", target: 75, xpReward: 180 },
      { level: 4, title: "Мудрец сообщества", target: 150, xpReward: 300 },
      { level: 5, title: "Хранитель знаний", target: 300, xpReward: 450 }
    ]
  }),

  createAchievement({
    id: "perfect-score",
    title: "Идеально!",
    description: "Получите максимальный балл при анализе идеи ИИ",
    icon: "trophy",
    category: "master",
    rarity: "legendary",
    tiers: [
      { level: 1, title: "Идеальный результат", target: 1, xpReward: 150 }
    ]
  }),

  createAchievement({
    id: "almost-perfect",
    title: "Почти совершенство",
    description: "Получайте высокие оценки при анализе идей",
    icon: "medal",
    category: "master",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Достойный результат", target: 80, xpReward: 40 },
      { level: 2, title: "Отличный результат", target: 85, xpReward: 80 },
      { level: 3, title: "Почти идеально", target: 90, xpReward: 150 },
      { level: 4, title: "Совершенство", target: 95, xpReward: 250 }
    ]
  }),

  createAchievement({
    id: "improvement-master",
    title: "Мастер улучшений",
    description: "Повышайте оценку своих идей после улучшения",
    icon: "target",
    category: "master",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Первый результат", target: 5, xpReward: 50 },
      { level: 2, title: "Улучшатель", target: 10, xpReward: 100 },
      { level: 3, title: "Мастер", target: 15, xpReward: 180 },
      { level: 4, title: "Эксперт", target: 20, xpReward: 300 },
      { level: 5, title: "Гений улучшений", target: 30, xpReward: 500 }
    ]
  }),

  createAchievement({
    id: "attention-to-detail",
    title: "Внимание к деталям",
    description: "Создавайте полностью заполненные идеи",
    icon: "gem",
    category: "master",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Аккуратный", target: 1, xpReward: 30 },
      { level: 2, title: "Внимательный", target: 5, xpReward: 60 },
      { level: 3, title: "Точный", target: 10, xpReward: 100 },
      { level: 4, title: "Деталист", target: 20, xpReward: 180 },
      { level: 5, title: "Перфекционист", target: 40, xpReward: 300 }
    ]
  }),

  createAchievement({
    id: "team-player",
    title: "Командный игрок",
    description: "Принимайте участие в совместных проектах",
    icon: "users",
    category: "master",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Помощник", target: 1, xpReward: 50 },
      { level: 2, title: "Участник команды", target: 3, xpReward: 100 },
      { level: 3, title: "Командный игрок", target: 5, xpReward: 180 },
      { level: 4, title: "Лидер команды", target: 10, xpReward: 300 },
      { level: 5, title: "Душа команды", target: 20, xpReward: 500 }
    ]
  }),

  createAchievement({
    id: "community-force",
    title: "Сила сообщества",
    description: "Участвуйте в крупных кооперациях",
    icon: "handshake",
    category: "master",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Группа", target: 3, xpReward: 60 },
      { level: 2, title: "Команда", target: 5, xpReward: 120 },
      { level: 3, title: "Объединение", target: 8, xpReward: 200 },
      { level: 4, title: "Сообщество", target: 12, xpReward: 350 },
      { level: 5, title: "Большой союз", target: 20, xpReward: 600 }
    ]
  }),

  createAchievement({
    id: "idea-unifier",
    title: "Объединяя идеи",
    description: "Развивайте идеи совместно с другими участниками",
    icon: "layers",
    category: "master",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Первый союз", target: 1, xpReward: 50 },
      { level: 2, title: "Соавтор", target: 3, xpReward: 100 },
      { level: 3, title: "Объединитель", target: 5, xpReward: 180 },
      { level: 4, title: "Создатель проектов", target: 10, xpReward: 300 },
      { level: 5, title: "Архитектор сотрудничества", target: 20, xpReward: 500 }
    ]
  }),

  createAchievement({
    id: "team-founder",
    title: "Основатель команды",
    description: "Создавайте команды и привлекайте участников",
    icon: "crown",
    category: "master",
    rarity: "legendary",
    tiers: [
      { level: 1, title: "Основатель", target: 2, xpReward: 60 },
      { level: 2, title: "Организатор", target: 5, xpReward: 120 },
      { level: 3, title: "Руководитель", target: 8, xpReward: 200 },
      { level: 4, title: "Лидер", target: 12, xpReward: 350 },
      { level: 5, title: "Великий лидер", target: 20, xpReward: 600 }
    ]
  }),

  createAchievement({
    id: "first-investment",
    title: "Первый инвестор",
    description: "Оформите первую демонстрационную заявку на инвестицию",
    icon: "gem",
    category: "master",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Первое вложение", target: 1, xpReward: 100 }
    ]
  }),

  createAchievement({
    id: "investment-portfolio",
    title: "Инвестиционный портфель",
    description: "Поддерживайте разные проекты инвестициями",
    icon: "layers",
    category: "master",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Начинающий инвестор", target: 2, xpReward: 50 },
      { level: 2, title: "Инвестор", target: 5, xpReward: 100 },
      { level: 3, title: "Опытный инвестор", target: 10, xpReward: 200 },
      { level: 4, title: "Стратег", target: 20, xpReward: 350 },
      { level: 5, title: "Мастер инвестиций", target: 50, xpReward: 600 }
    ]
  }),

  createAchievement({
    id: "business-angel",
    title: "Бизнес-ангел",
    description: "Поддерживайте перспективные проекты на разных этапах",
    icon: "trophy",
    category: "master",
    rarity: "legendary",
    tiers: [
      { level: 1, title: "Покровитель", target: 1, xpReward: 60 },
      { level: 2, title: "Бизнес-ангел", target: 3, xpReward: 120 },
      { level: 3, title: "Партнёр", target: 5, xpReward: 220 },
      { level: 4, title: "Меценат", target: 10, xpReward: 400 },
      { level: 5, title: "Легендарный инвестор", target: 20, xpReward: 700 }
    ]
  }),

  createAchievement({
    id: "photographer",
    title: "Фотограф",
    description: "Добавляйте фотографии в свои идеи",
    icon: "sparkles",
    category: "creator",
    rarity: "common",
    tiers: [
      { level: 1, title: "Первый кадр", target: 1, xpReward: 30 },
      { level: 2, title: "Фотолюбитель", target: 5, xpReward: 60 },
      { level: 3, title: "Фотограф", target: 10, xpReward: 100 },
      { level: 4, title: "Мастер кадра", target: 25, xpReward: 180 },
      { level: 5, title: "Визуальный мастер", target: 50, xpReward: 300 }
    ]
  }),

  createAchievement({
    id: "visual-storyteller",
    title: "Визуальный рассказчик",
    description: "Публикуйте идеи с максимальным количеством фотографий",
    icon: "star",
    category: "creator",
    rarity: "epic",
    tiers: [
      { level: 1, title: "Первая галерея", target: 1, xpReward: 50 },
      { level: 2, title: "Рассказчик", target: 3, xpReward: 100 },
      { level: 3, title: "Визуальный автор", target: 5, xpReward: 180 },
      { level: 4, title: "Мастер галереи", target: 10, xpReward: 300 },
      { level: 5, title: "Визуальный эксперт", target: 20, xpReward: 500 }
    ]
  }),

  createAchievement({
    id: "idea-gallery",
    title: "Галерея идей",
    description: "Создавайте публикации с фотографиями",
    icon: "layers",
    category: "creator",
    rarity: "rare",
    tiers: [
      { level: 1, title: "Первая коллекция", target: 3, xpReward: 40 },
      { level: 2, title: "Галерея", target: 10, xpReward: 80 },
      { level: 3, title: "Куратор", target: 20, xpReward: 140 },
      { level: 4, title: "Коллекционер", target: 40, xpReward: 250 },
      { level: 5, title: "Мастер оформления", target: 75, xpReward: 400 }
    ]
  }),

  createAchievement({
    id: "achievement-collector",
    title: "Коллекционер наград",
    description: "Открывайте другие достижения IdeaForge",
    icon: "medal",
    category: "master",
    rarity: "legendary",
    tiers: [
      { level: 1, title: "Собиратель", target: 5, xpReward: 50 },
      { level: 2, title: "Коллекционер", target: 10, xpReward: 100 },
      { level: 3, title: "Охотник за наградами", target: 15, xpReward: 200 },
      { level: 4, title: "Мастер коллекции", target: 20, xpReward: 350 },
      { level: 5, title: "Легендарная коллекция", target: 25, xpReward: 600 }
    ]
  }),

  createAchievement({
    id: "ideaforge-legend",
    title: "Легенда IdeaForge",
    description: "Достигайте максимального уровня в разных направлениях",
    icon: "gem",
    category: "master",
    rarity: "legendary",
    tiers: [
      { level: 1, title: "Признанный", target: 3, xpReward: 150 },
      { level: 2, title: "Выдающийся", target: 5, xpReward: 300 },
      { level: 3, title: "Легенда IdeaForge", target: 8, xpReward: 500 },
      { level: 4, title: "Вершина мастерства", target: 12, xpReward: 800 }
    ]
  })
];

export const mockUserGamification: UserGamification = {
  level: {
    level: 7,
    title: "Исследователь",
    currentXp: 680,
    nextLevelXp: 1000,
    totalXp: 5680
  },

  achievements,

  missions: [
    {
      id: "daily-comment",
      title: "Будьте активны",
      description: "Оставьте 3 комментария",
      xpReward: 60,
      progress: 2,
      target: 3,
      completed: false,
      period: "daily"
    },
    {
      id: "daily-explore",
      title: "Исследователь",
      description: "Изучите 5 проектов",
      xpReward: 40,
      progress: 3,
      target: 5,
      completed: false,
      period: "daily"
    },
    {
      id: "weekly-idea",
      title: "Новая идея",
      description: "Опубликуйте 1 идею",
      xpReward: 150,
      progress: 0,
      target: 1,
      completed: false,
      period: "weekly"
    }
  ],

  stats: {
    publishedIdeas: 4,
    receivedLikes: 38,
    commentsWritten: 12,
    collaborations: 1
  }
};

export const achievementConfigs = achievements;
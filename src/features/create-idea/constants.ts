import type { ProjectCategory } from "@/types/project";

export const ideaCategories: ProjectCategory[] = [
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

export const ideaSteps = [
  {
    id: 1,
    title: "Основная идея",
    description: "Название, описание и направление"
  },
  {
    id: 2,
    title: "Детали проекта",
    description: "Первичные вопросы"
  },
  {
    id: 3,
    title: "Уточнение идеи",
    description: "Дополнительные вопросы"
  },
  {
    id: 4,
    title: "AI-анализ",
    description: "Оценка потенциала"
  },
  {
    id: 5,
    title: "Публикация",
    description: "Подготовка и оформление"
  }
];
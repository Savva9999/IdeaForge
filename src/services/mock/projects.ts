import type { Project } from "@/types/project";

export const mockProjects: Project[] = [
  {
    id: "food-share",
    title: "FoodShare",
    description:
      "Сервис обмена продуктами между магазинами, кафе и благотворительными организациями для сокращения пищевых отходов.",
    category: "Еда и сервис",
    score: 87,
    author: "Дмитрий",
    authorInitials: "ДК",
    publishedAt: "Вчера",
    likes: 84,
    comments: 12,
    tags: ["FoodTech", "Благотворительность"],
    gradient: "from-orange-500/25 to-amber-500/10"
  },
  {
    id: "mind-space",
    title: "MindSpace",
    description:
      "Цифровое пространство для развития полезных привычек, самоорганизации и управления личными целями.",
    category: "Здоровье",
    score: 82,
    author: "Екатерина",
    authorInitials: "ЕК",
    publishedAt: "Вчера",
    likes: 72,
    comments: 15,
    tags: ["Wellness", "Продуктивность"],
    gradient: "from-sky-500/25 to-cyan-500/10"
  }
];

export const getProjectById = (id: string) => {
  return mockProjects.find((project) => project.id === id);
};
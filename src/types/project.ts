export type ProjectCategory =
  | "Технологии"
  | "Образование"
  | "Еда и сервис"
  | "Социальные проекты"
  | "Здоровье"
  | "Финансы"
  | "Городская среда"
  | "Культура"
  | "Спорт"
  | "Туризм"
  | "Другое";

export interface Project {
  id: string;
  title: string;
  description: string;
  category: ProjectCategory;
  score: number;
  author: string;
  authorInitials: string;
  authorAvatar?: string | null;
  publishedAt: string;
  likes: number;
  comments: number;
  tags: string[];
  publicationImages?: string[];
  featured?: boolean;
  gradient: string;
  href?: string;
  createdAt?: string;
  isUserProject?: boolean;
  engagementId?: string;
}
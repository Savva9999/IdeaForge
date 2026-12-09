import type { UserGamification } from "@/types/gamification";

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  avatar: string;
  initials: string;
  bio: string;
  location: string;
  website: string;
  joinedAt: string;

  role: "user" | "admin";

  gamification: UserGamification;
}
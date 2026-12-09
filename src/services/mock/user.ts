import type { UserProfile } from "@/types/user";
import { mockUserGamification } from "@/services/mock/gamification";

export const mockUserProfile: UserProfile = {
  id: "current-user",
  username: "",
  fullName: "Пользователь IdeaForge",
  avatar: "",
  initials: "U",
  bio: "",
  location: "",
  website: "",
  joinedAt: "",
  role: "user",
  gamification: mockUserGamification
};
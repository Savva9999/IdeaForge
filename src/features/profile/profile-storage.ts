import type { UserProfile } from "@/types/user";
import { mockUserProfile } from "@/services/mock/user";

const UPDATE_EVENT = "ideaforge-profile-updated";

function getStorageKey(userId: string) {
  return `ideaforge-user-profile:${userId}`;
}

function getUpdateEvent(userId: string) {
  return `${UPDATE_EVENT}:${userId}`;
}

export function getUserProfile(
  userId: string,
  accountData?: {
    name?: string | null;
    image?: string | null;
    email?: string | null;
  }
): UserProfile {
  if (typeof window === "undefined" || !userId) {
    return mockUserProfile;
  }

  try {
    const saved = localStorage.getItem(getStorageKey(userId));
    const parsed = saved
      ? (JSON.parse(saved) as Partial<UserProfile>)
      : {};

    const accountName =
      accountData?.name?.trim() ||
      accountData?.email?.split("@")[0] ||
      mockUserProfile.fullName;

    return {
      ...mockUserProfile,
      ...parsed,
      id: userId,
      fullName: accountName,
      avatar:
        parsed.avatar !== undefined
          ? parsed.avatar
          : accountData?.image ?? "",
      gamification: mockUserProfile.gamification
    };
  } catch (error) {
    console.error("Не удалось загрузить профиль:", error);

    return {
      ...mockUserProfile,
      id: userId,
      fullName:
        accountData?.name ||
        accountData?.email?.split("@")[0] ||
        mockUserProfile.fullName,
      avatar: accountData?.image ?? ""
    };
  }
}

export function updateUserProfile(
  userId: string,
  updates: Partial<
    Pick<
      UserProfile,
      "fullName" | "username" | "avatar" | "bio" | "location" | "website"
    >
  >
): UserProfile {
  if (typeof window === "undefined" || !userId) {
    return mockUserProfile;
  }

  const currentProfile = getUserProfile(userId);

  const updatedProfile: UserProfile = {
    ...currentProfile,
    ...updates
  };

  localStorage.setItem(
    getStorageKey(userId),
    JSON.stringify(updatedProfile)
  );

  window.dispatchEvent(new Event(getUpdateEvent(userId)));

  return updatedProfile;
}

export function subscribeToProfile(
  userId: string,
  callback: () => void
) {
  if (typeof window === "undefined" || !userId) {
    return () => {};
  }

  const handleStorage = (event: StorageEvent) => {
    if (event.key === getStorageKey(userId)) {
      callback();
    }
  };

  const updateEvent = getUpdateEvent(userId);

  window.addEventListener(updateEvent, callback);
  window.addEventListener("storage", handleStorage);

  return () => {
    window.removeEventListener(updateEvent, callback);
    window.removeEventListener("storage", handleStorage);
  };
}
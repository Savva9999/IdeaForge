export interface AppNotification {
  id: string;
  type: "like" | "comment" | "system";
  title: string;
  description: string;
  createdAt: string;
  href: string;
  read: boolean;
}

const STORAGE_KEY = "ideaforge-notifications";
const UPDATE_EVENT = "ideaforge-notifications-updated";

export const initialNotifications: AppNotification[] = [
  {
    id: "notification-1",
    type: "like",
    title: "Новая активность",
    description: "Ваш проект получил новый лайк",
    createdAt: new Date().toISOString(),
    href: "/projects/smart-campus",
    read: false
  },
  {
    id: "notification-2",
    type: "comment",
    title: "Новый комментарий",
    description: "К вашему проекту оставили комментарий",
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    href: "/projects/green-city",
    read: false
  },
  {
    id: "notification-3",
    type: "system",
    title: "Добро пожаловать в IdeaForge!",
    description:
      "Создавайте идеи, развивайте проекты и общайтесь с сообществом",
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    href: "/explore",
    read: true
  }
];

export function getNotifications(): AppNotification[] {
  if (typeof window === "undefined") {
    return initialNotifications;
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      return initialNotifications;
    }

    return JSON.parse(saved) as AppNotification[];
  } catch {
    return initialNotifications;
  }
}

function saveNotifications(notifications: AppNotification[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));

  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function getUnreadNotificationsCount(): number {
  return getNotifications().filter(
    (notification) => !notification.read
  ).length;
}

export function markNotificationAsRead(id: string) {
  const notifications = getNotifications().map((notification) =>
    notification.id === id
      ? { ...notification, read: true }
      : notification
  );

  saveNotifications(notifications);
}

export function markAllNotificationsAsRead() {
  const notifications = getNotifications().map((notification) => ({
    ...notification,
    read: true
  }));

  saveNotifications(notifications);
}

export function deleteNotification(id: string) {
  const notifications = getNotifications().filter(
    (notification) => notification.id !== id
  );

  saveNotifications(notifications);
}

export function clearNotifications() {
  saveNotifications([]);
}

export function addNotification(
  notification: Omit<
    AppNotification,
    "id" | "createdAt" | "read"
  >
) {
  const notifications = getNotifications();

  const newNotification: AppNotification = {
    ...notification,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
    read: false
  };

  saveNotifications([newNotification, ...notifications]);
}
import { addNotification } from "@/features/notifications/notification-storage";

export interface ProjectComment {
  id: string;
  author: string;
  text: string;
  createdAt: string;
}

export interface ProjectEngagement {
  liked: boolean;
  likes: number;
  comments: ProjectComment[];
}

const STORAGE_KEY = "ideaforge-project-engagement";
const UPDATE_EVENT = "ideaforge-engagement-updated";

type EngagementStorage = Record<
  string,
  {
    liked: boolean;
    comments: ProjectComment[];
  }
>;

function readStorage(): EngagementStorage {
  if (typeof window === "undefined") return {};

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
}

function writeStorage(data: EngagementStorage) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  window.dispatchEvent(new Event(UPDATE_EVENT));
}

export function getProjectEngagement(
  projectId: string,
  initialLikes: number,
  initialComments: number
): ProjectEngagement {
  const data = readStorage();
  const projectData = data[projectId];

  return {
    liked: projectData?.liked ?? false,
    likes: initialLikes + (projectData?.liked ? 1 : 0),
    comments: projectData?.comments ?? []
  };
}

export function getProjectCommentCount(projectId: string) {
  return readStorage()[projectId]?.comments?.length ?? 0;
}

export function toggleProjectLike(projectId: string) {
  const data = readStorage();
  const current = data[projectId] ?? {
    liked: false,
    comments: []
  };

  const newLikedState = !current.liked;

  data[projectId] = {
    ...current,
    liked: newLikedState
  };

  writeStorage(data);

  // Уведомление создаётся только при установке лайка.
  if (newLikedState) {
    addNotification({
      type: "like",
      title: "Новый лайк",
      description: "Кто-то оценил ваш проект",
      href: `/projects/${projectId}`
    });
  }
}

export function addProjectComment(
  projectId: string,
  text: string
) {
  const normalizedText = text.trim();

  if (!normalizedText) return;

  const data = readStorage();
  const current = data[projectId] ?? {
    liked: false,
    comments: []
  };

  const comment: ProjectComment = {
    id: crypto.randomUUID(),
    author: "Вы",
    text: normalizedText,
    createdAt: new Date().toISOString()
  };

  data[projectId] = {
    ...current,
    comments: [...current.comments, comment]
  };

  writeStorage(data);

  addNotification({
    type: "comment",
    title: "Новый комментарий",
    description: "К вашему проекту добавлен комментарий",
    href: `/projects/${projectId}`
  });
}

export function subscribeToEngagement(callback: () => void) {
  window.addEventListener(UPDATE_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(UPDATE_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function deleteProjectComment(
  projectId: string,
  commentId: string
) {
  const data = readStorage();
  const current = data[projectId];

  if (!current) return;

  data[projectId] = {
    ...current,
    comments: current.comments.filter(
      (comment) => comment.id !== commentId
    )
  };

  writeStorage(data);
}

export function getTotalWrittenComments(): number {
  const data = readStorage();

  return Object.values(data).reduce((total, project) => {
    const userComments = project.comments.filter(
      (comment) => comment.author === "Вы"
    );

    return total + userComments.length;
  }, 0);
}
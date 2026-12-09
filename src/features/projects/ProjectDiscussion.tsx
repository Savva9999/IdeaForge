"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Heart,
  MessageCircle,
  Send,
  Trash2
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { useAuthModal } from "@/components/auth/AuthProvider";

interface ProjectDiscussionProps {
  projectId: string;
  initialLikes: number;
  initialComments: number;
}

interface ProjectComment {
  id: string;
  text: string;
  author: string;
  userId: string;
  createdAt: string;
}

function formatCommentDate(date: string) {
  return new Date(date).toLocaleString("ru-RU", {
    day: "numeric",
    month: "long",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function ProjectDiscussion({
  projectId,
  initialLikes,
  initialComments
}: ProjectDiscussionProps) {
  const { data: session, isPending } = authClient.useSession();
  const { requireAuth } = useAuthModal();

  const isAuthenticated = Boolean(session?.user);

  const [liked, setLiked] = useState(false);
  const [likes, setLikes] = useState(initialLikes);
  const [likeLoading, setLikeLoading] = useState(false);
  const [likeError, setLikeError] = useState("");

  const [comments, setComments] = useState<ProjectComment[]>([]);
  const [commentCount, setCommentCount] = useState(initialComments);
  const [commentText, setCommentText] = useState("");
  const [commentsLoading, setCommentsLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [commentError, setCommentError] = useState("");
  const [deletingCommentId, setDeletingCommentId] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadLikes() {
      try {
        const response = await fetch(
          `/api/projects/${projectId}/like`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Не удалось загрузить лайки");
        }

        if (isMounted) {
          setLiked(data.liked);
          setLikes(data.likes);
        }
      } catch (error) {
        console.error("Ошибка загрузки лайков:", error);
      }
    }

    loadLikes();

    return () => {
      isMounted = false;
    };
  }, [projectId]);

  useEffect(() => {
    let isMounted = true;

    async function loadComments() {
      setCommentsLoading(true);

      try {
        const response = await fetch(
          `/api/projects/${projectId}/comments`
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Не удалось загрузить комментарии");
        }

        if (isMounted) {
          setComments(data.comments);
          setCommentCount(data.comments.length);
        }
      } catch (error) {
        console.error("Ошибка загрузки комментариев:", error);
      } finally {
        if (isMounted) {
          setCommentsLoading(false);
        }
      }
    }

    loadComments();

    return () => {
      isMounted = false;
    };
  }, [projectId]);

  async function handleLike() {
    if (isPending || likeLoading) return;

    if (!isAuthenticated) {
      requireAuth();
      return;
    }

    setLikeLoading(true);
    setLikeError("");

    try {
      const response = await fetch(
        `/api/projects/${projectId}/like`,
        {
          method: "POST"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось обработать лайк");
      }

      setLiked(data.liked);
      setLikes(data.likes);
    } catch (error) {
      setLikeError(
        error instanceof Error
          ? error.message
          : "Не удалось поставить лайк"
      );
    } finally {
      setLikeLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isPending || commentLoading) return;

    if (!isAuthenticated) {
      requireAuth();
      return;
    }

    const text = commentText.trim();

    if (!text) return;

    setCommentLoading(true);
    setCommentError("");

    try {
      const response = await fetch(
        `/api/projects/${projectId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ text })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось отправить комментарий");
      }

      setComments((current) => [
        data.comment,
        ...current
      ]);

      setCommentCount((current) => current + 1);
      setCommentText("");
    } catch (error) {
      setCommentError(
        error instanceof Error
          ? error.message
          : "Не удалось отправить комментарий"
      );
    } finally {
      setCommentLoading(false);
    }
  }

  async function handleDeleteComment(commentId: string) {
    if (deletingCommentId) return;

    setDeletingCommentId(commentId);
    setCommentError("");

    try {
      const response = await fetch(
        `/api/projects/${projectId}/comments/${commentId}`,
        {
          method: "DELETE"
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Не удалось удалить комментарий");
      }

      setComments((current) =>
        current.filter((comment) => comment.id !== commentId)
      );

      setCommentCount((current) => Math.max(0, current - 1));
    } catch (error) {
      setCommentError(
        error instanceof Error
          ? error.message
          : "Не удалось удалить комментарий"
      );
    } finally {
      setDeletingCommentId(null);
    }
  }

  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm sm:p-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Обсуждение проекта
          </h2>

          <p className="mt-1 text-sm text-gray-500">
            Поделитесь мнением и обсудите идею с сообществом
          </p>
        </div>

        <button
          type="button"
          onClick={handleLike}
          disabled={likeLoading || isPending}
          className={`inline-flex w-fit items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition disabled:cursor-wait disabled:opacity-70 ${
            liked
              ? "bg-rose-50 text-rose-600"
              : "bg-gray-50 text-gray-600 hover:bg-rose-50 hover:text-rose-600"
          }`}
        >
          <Heart
            size={17}
            fill={liked ? "currentColor" : "none"}
          />

          Нравится · {likes}
        </button>
      </div>

      {likeError && (
        <p className="mt-3 text-sm text-rose-500">
          {likeError}
        </p>
      )}

      <div className="mt-7 border-t border-gray-100 pt-6">
        <div className="flex items-center gap-2">
          <MessageCircle size={18} className="text-violet-500" />

          <h3 className="text-sm font-bold text-gray-900">
            Комментарии ({commentCount})
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="mt-4">
          <textarea
            value={commentText}
            onChange={(event) => setCommentText(event.target.value)}
            placeholder="Напишите, что думаете об этой идее..."
            rows={3}
            maxLength={1000}
            disabled={commentLoading || isPending}
            className="w-full resize-y rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-violet-300 focus:bg-white focus:ring-4 focus:ring-violet-50 disabled:opacity-60"
          />

          <div className="mt-3 flex items-center justify-between gap-3">
            <span className="text-xs text-gray-400">
              {commentText.length}/1000
            </span>

            <button
              type="submit"
              disabled={!commentText.trim() || commentLoading || isPending}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Send size={15} />

              {commentLoading ? "Отправка..." : "Отправить"}
            </button>
          </div>

          {commentError && (
            <p className="mt-3 text-sm text-rose-500">
              {commentError}
            </p>
          )}
        </form>
      </div>

      <div className="mt-7 space-y-4">
        {commentsLoading ? (
          <div className="rounded-xl bg-gray-50 px-5 py-8 text-center">
            <p className="text-sm text-gray-500">
              Загружаем комментарии...
            </p>
          </div>
        ) : comments.length === 0 ? (
          <div className="rounded-xl bg-gray-50 px-5 py-8 text-center">
            <MessageCircle
              className="mx-auto text-gray-300"
              size={25}
            />

            <p className="mt-3 text-sm font-medium text-gray-600">
              Пока нет комментариев
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Станьте первым, кто поделится своим мнением
            </p>
          </div>
        ) : (
          comments.map((comment) => (
            <article
              key={comment.id}
              className="flex gap-3 rounded-xl border border-gray-100 p-4"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-bold text-violet-600">
                {comment.author.slice(0, 1).toUpperCase()}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-gray-900">
                      {comment.author}
                    </p>

                    {comment.userId === session?.user?.id && (
                      <button
                        type="button"
                        onClick={() => handleDeleteComment(comment.id)}
                        disabled={deletingCommentId === comment.id}
                        title="Удалить комментарий"
                        className="rounded-md p-1 text-gray-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-40"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>

                  <time className="text-[11px] text-gray-400">
                    {formatCommentDate(comment.createdAt)}
                  </time>
                </div>

                <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-gray-600">
                  {comment.text}
                </p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}
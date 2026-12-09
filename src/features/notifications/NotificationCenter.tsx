"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import {
  Bell,
  CheckCheck,
  Heart,
  MessageCircle,
  Sparkles,
  X,
  Trash2
} from "lucide-react";

import type { AppNotification } from "./notification-storage";

type NotificationFilter = "all" | "unread";

function formatNotificationDate(date: string) {
  const difference = Math.max(
    0,
    Date.now() - new Date(date).getTime()
  );

  const minutes = Math.floor(difference / 60000);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (minutes < 1) return "Только что";
  if (minutes < 60) return `${minutes} мин. назад`;
  if (hours < 24) return `${hours} ч. назад`;
  if (days === 1) return "Вчера";
  if (days < 7) return `${days} дн. назад`;

  return new Date(date).toLocaleDateString("ru-RU", {
    day: "numeric",
    month: "short"
  });
}

function getNotificationIcon(type: AppNotification["type"]) {
  if (type === "like") return Heart;
  if (type === "comment") return MessageCircle;

  return Sparkles;
}

export function NotificationCenter() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isClearConfirmOpen, setIsClearConfirmOpen] = useState(false);
  const [filter, setFilter] = useState<NotificationFilter>("all");

  const loadNotifications = useCallback(async () => {
    try {
      const response = await fetch("/api/notifications", {
        cache: "no-store"
      });

      if (!response.ok) {
        if (response.status === 401) {
          setNotifications([]);
          setUnreadCount(0);
        }

        return;
      }

      const data = await response.json();

      setNotifications(data.notifications ?? []);
      setUnreadCount(data.unreadCount ?? 0);
    } catch (error) {
      console.error("Notifications loading error:", error);
    }
  }, []);

  useEffect(() => {
    loadNotifications();

    const interval = window.setInterval(
      loadNotifications,
      15000
    );

    const handleFocus = () => {
      loadNotifications();
    };

    window.addEventListener("focus", handleFocus);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", handleFocus);
    };
  }, [loadNotifications]);

  const visibleNotifications = useMemo(() => {
    if (filter === "unread") {
      return notifications.filter(
        (notification) => !notification.read
      );
    }

    return notifications;
  }, [notifications, filter]);

  const handleMarkAsRead = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: "PATCH"
      });

      if (!response.ok) {
        throw new Error("Не удалось отметить уведомление");
      }

      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, read: true }
            : notification
        )
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    } catch (error) {
      console.error("Mark notification as read error:", error);
      loadNotifications();
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      const response = await fetch(
        "/api/notifications/read-all",
        { method: "PATCH" }
      );

      if (!response.ok) {
        throw new Error("Не удалось обновить уведомления");
      }

      setNotifications((current) =>
        current.map((notification) => ({
          ...notification,
          read: true
        }))
      );

      setUnreadCount(0);
    } catch (error) {
      console.error("Mark all notifications error:", error);
      loadNotifications();
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const response = await fetch(`/api/notifications/${id}`, {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Не удалось удалить уведомление");
      }

      const deletedNotification = notifications.find(
        (notification) => notification.id === id
      );

      setNotifications((current) =>
        current.filter((notification) => notification.id !== id)
      );

      if (deletedNotification && !deletedNotification.read) {
        setUnreadCount((current) => Math.max(0, current - 1));
      }
    } catch (error) {
      console.error("Notification deletion error:", error);
      loadNotifications();
    }
  };

  const handleClearAll = async () => {
    try {
      const response = await fetch("/api/notifications", {
        method: "DELETE"
      });

      if (!response.ok) {
        throw new Error("Не удалось очистить уведомления");
      }

      setNotifications([]);
      setUnreadCount(0);
      setIsClearConfirmOpen(false);
    } catch (error) {
      console.error("Notifications clearing error:", error);
      loadNotifications();
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen((current) => !current);

          if (!isOpen) {
            loadNotifications();
          }
        }}
        aria-label="Уведомления"
        aria-expanded={isOpen}
        className={`relative rounded-xl p-2.5 transition ${
          isOpen
            ? "bg-violet-50 text-violet-600"
            : "text-gray-500 hover:bg-gray-100"
        }`}
      >
        <Bell size={19} />

        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full border-2 border-white bg-violet-600 px-1 text-[9px] font-bold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Закрыть уведомления"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-40 cursor-default"
          />

          <section className="absolute right-0 top-[calc(100%+14px)] z-50 w-[min(390px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl shadow-gray-900/10">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
              <div>
                <h2 className="text-sm font-bold text-gray-900">
                  Уведомления
                </h2>

                <p className="mt-1 text-xs text-gray-400">
                  {unreadCount > 0
                    ? `${unreadCount} непрочитанных`
                    : "Всё просмотрено"}
                </p>
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllAsRead}
                    title="Прочитать все"
                    className="rounded-lg p-2 text-gray-400 transition hover:bg-violet-50 hover:text-violet-600"
                  >
                    <CheckCheck size={17} />
                  </button>
                )}

                {notifications.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setIsClearConfirmOpen(true)}
                    className="rounded-lg px-2 py-2 text-xs font-medium text-gray-400 transition hover:bg-rose-50 hover:text-rose-600"
                  >
                    Очистить
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Закрыть"
                  className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
                >
                  <X size={17} />
                </button>
              </div>
            </div>

            <div className="flex gap-2 border-b border-gray-100 px-5 py-3">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  filter === "all"
                    ? "bg-violet-100 text-violet-700"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                Все ({notifications.length})
              </button>

              <button
                type="button"
                onClick={() => setFilter("unread")}
                className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                  filter === "unread"
                    ? "bg-violet-100 text-violet-700"
                    : "text-gray-500 hover:bg-gray-100"
                }`}
              >
                Непрочитанные ({unreadCount})
              </button>
            </div>

            <div className="max-h-[420px] overflow-y-auto">
              {visibleNotifications.length > 0 ? (
                visibleNotifications.map((notification) => {
                  const Icon = getNotificationIcon(notification.type);

                  return (
                    <div
                      key={notification.id}
                      className={`group flex gap-3 border-b border-gray-50 px-5 py-4 transition hover:bg-violet-50/50 ${
                        !notification.read ? "bg-violet-50/30" : ""
                      }`}
                    >
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                        <Icon size={18} />

                        {!notification.read && (
                          <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-violet-500" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-start justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-800">
                            {notification.title}
                          </p>

                          <span className="shrink-0 text-[10px] text-gray-400">
                            {formatNotificationDate(notification.createdAt)}
                          </span>
                        </div>

                        <p className="mt-1 text-xs leading-5 text-gray-500">
                          {notification.description}
                        </p>

                        <div className="mt-3 flex items-center gap-3">
                          <Link
                            href={notification.href}
                            onClick={() => {
                              if (!notification.read) {
                                void handleMarkAsRead(notification.id);
                              }

                              setIsOpen(false);
                            }}
                            className="text-xs font-semibold text-violet-600 transition hover:text-violet-800"
                          >
                            Открыть
                          </Link>

                          {!notification.read && (
                            <button
                              type="button"
                              onClick={() =>
                                handleMarkAsRead(notification.id)
                              }
                              className="text-xs font-medium text-gray-400 transition hover:text-violet-600"
                            >
                              Прочитано
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(notification.id)}
                            aria-label="Удалить уведомление"
                            title="Удалить"
                            className="ml-auto rounded-lg p-1.5 text-gray-300 opacity-100 transition hover:bg-rose-50 hover:text-rose-500 sm:opacity-0 sm:group-hover:opacity-100"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="px-5 py-12 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-500">
                    <Bell size={22} />
                  </div>

                  <p className="mt-4 text-sm font-semibold text-gray-800">
                    {filter === "unread"
                      ? "Нет непрочитанных уведомлений"
                      : "Пока нет уведомлений"}
                  </p>

                  <p className="mt-1 text-xs text-gray-400">
                    Здесь появятся новости о твоих проектах
                  </p>
                </div>
              )}
            </div>

            <div className="border-t border-gray-100 bg-gray-50/70 px-5 py-3">
              <p className="text-center text-[10px] text-gray-400">
                IdeaForge · Центр активности
              </p>
            </div>
          </section>
        </>
      )}

      {isClearConfirmOpen &&
        createPortal(
          <div
            className="fixed inset-0 z-[9999] flex items-center justify-center bg-gray-950/30 px-4 backdrop-blur-[3px]"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) {
                setIsClearConfirmOpen(false);
              }
            }}
          >
            <div className="w-full max-w-[400px] rounded-[24px] border border-gray-100 bg-white p-6 shadow-2xl shadow-gray-900/15">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                <Bell size={22} />
              </div>

              <h3 className="mt-5 text-lg font-bold text-gray-900">
                Очистить уведомления?
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Все уведомления будут удалены без возможности восстановления.
                Это действие нельзя отменить.
              </p>

              <div className="mt-7 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsClearConfirmOpen(false)}
                  className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Отмена
                </button>

                <button
                  type="button"
                  onClick={handleClearAll}
                  className="flex-1 rounded-xl bg-rose-500 px-4 py-3 text-sm font-semibold text-white shadow-sm shadow-rose-200 transition hover:bg-rose-600"
                >
                  Удалить все
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
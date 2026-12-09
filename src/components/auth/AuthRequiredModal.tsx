"use client";

import { useEffect } from "react";
import Link from "next/link";
import { LockKeyhole, X } from "lucide-react";

interface AuthRequiredModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AuthRequiredModal({
  isOpen,
  onClose
}: AuthRequiredModalProps) {
  useEffect(() => {
    if (!isOpen) return;

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-white/10 bg-[#151923] p-7 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть окно"
          className="absolute right-5 top-5 rounded-xl p-2 text-gray-400 transition hover:bg-white/10 hover:text-white"
        >
          <X size={20} />
        </button>

        <div className="flex flex-col items-center text-center">
          <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-500/15 text-blue-400">
            <LockKeyhole size={30} />
          </div>

          <h2
            id="auth-modal-title"
            className="text-2xl font-bold text-white"
          >
            Требуется авторизация
          </h2>

          <p className="mt-3 max-w-sm text-sm leading-6 text-gray-400">
            Войдите в аккаунт или зарегистрируйтесь,
            чтобы создавать идеи, сохранять проекты,
            получать достижения и общаться с сообществом.
          </p>

          <div className="mt-7 flex w-full flex-col gap-3">
            <Link
              href="/login"
              onClick={onClose}
              className="flex w-full items-center justify-center rounded-xl bg-blue-600 px-5 py-3.5 font-semibold text-white transition hover:bg-blue-500"
            >
              Авторизоваться
            </Link>

            <Link
              href="/register"
              onClick={onClose}
              className="flex w-full items-center justify-center rounded-xl border border-white/10 bg-white/5 px-5 py-3.5 font-semibold text-white transition hover:bg-white/10"
            >
              Зарегистрироваться
            </Link>
          </div>

          <p className="mt-5 text-xs text-gray-500">
            Присоединяйтесь к сообществу IdeaForge
          </p>
        </div>
      </div>
    </div>
  );
}
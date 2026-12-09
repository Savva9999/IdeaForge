"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { NotificationCenter } from "@/features/notifications/NotificationCenter";
import { authClient } from "@/lib/auth-client";

import {
  ChevronDown,
  LogOut,
  Menu
} from "lucide-react";

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const router = useRouter();
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const { data: session, isPending } = authClient.useSession();

  async function handleLogout() {
    await authClient.signOut();

    setProfileMenuOpen(false);
    router.push("/");
    router.refresh();
  }

  const user = session?.user;

  const userInitial =
    user?.name?.trim().charAt(0).toUpperCase() || "U";

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-gray-100 bg-white/90 px-4 backdrop-blur-xl md:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Открыть меню"
          className="rounded-xl p-2 text-gray-500 transition hover:bg-gray-100 lg:hidden"
        >
          <Menu size={20} />
        </button>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        {isPending ? (
          <div className="h-10 w-24 animate-pulse rounded-xl bg-gray-100" />
        ) : user ? (
          <>
            <NotificationCenter />

            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 transition hover:bg-gray-50"
              >
                <div className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-400 to-indigo-600 text-sm font-bold text-white shadow-sm shadow-violet-100">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    userInitial
                  )}
                </div>

                <div className="hidden max-w-[130px] text-left sm:block">
                  <p className="truncate text-xs font-semibold text-gray-800">
                    {user.name || "Пользователь"}
                  </p>

                  <p className="truncate text-[10px] text-gray-400">
                    {user.email}
                  </p>
                </div>

                <ChevronDown
                  size={15}
                  className={`hidden text-gray-400 transition sm:block ${
                    profileMenuOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 top-full z-50 mt-3 w-60 overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-xl shadow-gray-900/10">
                  <div className="border-b border-gray-100 px-3 py-3">
                    <p className="truncate text-sm font-semibold text-gray-800">
                      {user.name}
                    </p>

                    <p className="truncate text-xs text-gray-400">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    href="/profile"
                    onClick={() => setProfileMenuOpen(false)}
                    className="mt-2 flex items-center rounded-xl px-3 py-2.5 text-sm font-medium text-gray-700 transition hover:bg-violet-50 hover:text-violet-700"
                  >
                    Мой профиль
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <LogOut size={16} />
                    Выйти из аккаунта
                  </button>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl px-3 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 sm:px-4"
            >
              Войти
            </Link>

            <Link
              href="/register"
              className="rounded-xl bg-violet-600 px-3 py-2.5 text-sm font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 sm:px-4"
            >
              Регистрация
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
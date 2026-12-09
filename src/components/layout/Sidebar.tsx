"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthModal } from "@/components/auth/AuthProvider";
import { authClient } from "@/lib/auth-client";
import {
  Award,
  Compass,
  FolderKanban,
  Home,
  Lightbulb,
  Plus,
  Sparkles,
  Trophy,
  X,
  Zap,
  ArrowUpRight
} from "lucide-react";

interface SidebarProps {
  mobileOpen: boolean;
  onClose: () => void;
}

const mainNavigation = [
  {
    label: "Главная",
    href: "/",
    icon: Home
  },
  {
    label: "Исследовать",
    href: "/explore",
    icon: Compass
  },
  {
    label: "Мои проекты",
    href: "/my-projects",
    icon: FolderKanban
  }
];

const gameNavigation = [
  {
    label: "Мой прогресс",
    href: "/profile",
    icon: Zap
  },
  {
    label: "Достижения",
    href: "/profile#achievements",
    icon: Award
  },
  {
    label: "Рейтинг",
    href: "/leaderboard",
    icon: Trophy
  }
];

export function Sidebar({ mobileOpen, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const { requireAuth } = useAuthModal();

  const isAuthenticated = Boolean(session?.user);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href.split("#")[0];
  };

    const handleProtectedNavigation = (
      event: React.MouseEvent<HTMLAnchorElement>
    ) => {
      if (isPending) {
        event.preventDefault();
        return;
      }

      if (!isAuthenticated) {
        event.preventDefault();
        onClose();
        requireAuth();
        return;
      }

      onClose();
    };

  const renderNavigation = (items: typeof mainNavigation) =>
    items.map((item) => {
      const Icon = item.icon;
      const active = isActive(item.href);

      return (
        <Link
          key={item.href}
          href={item.href}
          onClick={(event) => {
            const protectedLinks = [
              "/my-projects",
              "/profile",
              "/leaderboard"
            ];

            if (protectedLinks.includes(item.href.split("#")[0])) {
              handleProtectedNavigation(event);
              return;
            }

            onClose();
          }}
          className={`group relative flex items-center gap-3 overflow-hidden rounded-xl border px-4 py-3 text-[13px] font-semibold transition-all duration-200 ${
            active
              ? "border-[#E9E2FF] bg-gradient-to-r from-[#F2EEFF] to-[#FAF8FF] text-[#704FE0] shadow-[0_2px_8px_rgba(118,85,232,0.06)]"
              : "border-transparent text-[#858397] hover:border-[#F0EDF8] hover:bg-[#FAF9FD] hover:text-[#38364A]"
          }`}
        >
          {active && (
            <span className="absolute bottom-2 left-0 top-2 w-[3px] rounded-r-full bg-gradient-to-b from-[#A58AFF] to-[#704FE0]" />
          )}

          <Icon
            size={19}
            className={`shrink-0 transition-all duration-200 ${
              active
                ? "text-[#7655E8]"
                : "text-[#A5A2B5] group-hover:translate-x-0.5 group-hover:text-[#7655E8]"
            }`}
          />

          <span>{item.label}</span>

          {active && (
            <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-600" />
          )}
        </Link>
      );
    });

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Закрыть меню"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-gray-950/30 backdrop-blur-[2px] lg:hidden"
        />
      )}

      <aside
        className={`fixed bottom-0 left-0 top-0 z-50 flex w-[260px] flex-col border-r border-gray-100 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="relative flex h-[76px] items-center justify-between border-b border-[#F0EEF6] px-5">
          <Link
            href="/"
            onClick={onClose}
            className="group flex items-center gap-3"
          >
            <div className="relative flex h-10 w-10 items-center justify-center rounded-[14px] bg-gradient-to-br from-[#8B6CF6] via-[#7655E8] to-[#6241D8] text-white shadow-[0_5px_14px_rgba(118,85,232,0.25)] transition-transform duration-300 group-hover:scale-105">
              <Lightbulb size={21} strokeWidth={2.2} />

              <div className="absolute -right-1 -top-1 h-3 w-3 rounded-full border-2 border-white bg-[#B9A5FF]" />
            </div>

            <div>
              <span className="block text-[20px] font-extrabold tracking-[-0.8px] text-[#292638]">
                Idea<span className="text-[#7655E8]">Forge</span>
              </span>

              <span className="mt-[-1px] block text-[9px] font-semibold uppercase tracking-[1.5px] text-[#A5A1B8]">
                Ideas into reality
              </span>
            </div>
          </Link>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-[#A5A1B8] transition hover:bg-[#F4F2FA] hover:text-[#7655E8] lg:hidden"
            aria-label="Закрыть меню"
          >
            <X size={19} />
          </button>
        </div>

        <div className="sidebar-scroll flex-1 space-y-8 overflow-y-auto px-4 py-6">
          <div>
            <div className="mb-3 flex items-center justify-between px-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A19DB3]">
                Рабочее пространство
              </p>
            </div>

            <nav className="space-y-1">
              {renderNavigation(mainNavigation)}
            </nav>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between px-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A19DB3]">
                Игровой процесс
              </p>
            </div>

            <nav className="space-y-1">
              {renderNavigation(gameNavigation)}
            </nav>
          </div>

          <div>
            <div className="mb-3 flex items-center justify-between px-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#A19DB3]">
                Создание
              </p>
            </div>

            <Link
              href="/create"
              onClick={handleProtectedNavigation}
              className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-500 transition-all hover:bg-violet-50 hover:text-violet-700"
            >
              <Plus
                size={19}
                className="text-gray-400 transition-colors group-hover:text-violet-600"
              />
              Создать идею
              <ArrowUpRight
                size={15}
                className="ml-auto text-gray-300 opacity-0 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
              />
            </Link>
          </div>
        </div>

        <div className="border-t border-gray-100 p-4">
          <div className="rounded-2xl border border-violet-100/80 bg-gradient-to-br from-violet-50 via-white to-blue-50 p-4">
            <div className="mb-2 flex items-center gap-2 text-violet-700">
              <Sparkles size={17} />
              <span className="text-sm font-bold">Есть идея?</span>
            </div>

            <p className="mb-3 text-xs leading-5 text-gray-500">
              Поделись задумкой для её реализации.
            </p>

            <Link
              href="/create"
              onClick={onClose}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-3 py-2.5 text-xs font-semibold text-white shadow-sm shadow-violet-200 transition hover:bg-violet-700 hover:shadow-md"
            >
              <Plus size={15} />
              Новая идея
            </Link>
          </div>

          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="h-px w-5 bg-[#EEEAF5]" />
            <p className="text-[10px] font-medium tracking-wide text-[#AAA6B8]">
              IdeaForge © 2026
            </p>
            <span className="h-px w-5 bg-[#EEEAF5]" />
          </div>
        </div>
      </aside>
    </>
  );
}
"use client";

import { useState } from "react";
import {
  Check,
  ChevronDown,
  Layers,
  Lightbulb,
  Compass,
  Users,
  Crown,
  Sparkles,
  Shield,
  Gem,
  Star
} from "lucide-react";

type FilterOption = {
  value: string;
  label: string;
  icon?: React.ElementType;
  color?: string;
  background?: string;
};

type AchievementFilterProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  type: "category" | "rarity";
};

const categoryOptions: FilterOption[] = [
  {
    value: "all",
    label: "Все категории",
    icon: Layers,
    color: "text-violet-600",
    background: "bg-violet-50"
  },
  {
    value: "creator",
    label: "Создатель",
    icon: Lightbulb,
    color: "text-violet-600",
    background: "bg-violet-50"
  },
  {
    value: "explorer",
    label: "Исследователь",
    icon: Compass,
    color: "text-sky-600",
    background: "bg-sky-50"
  },
  {
    value: "social",
    label: "Социальный",
    icon: Users,
    color: "text-rose-600",
    background: "bg-rose-50"
  },
  {
    value: "master",
    label: "Мастер",
    icon: Crown,
    color: "text-amber-600",
    background: "bg-amber-50"
  }
];

const rarityOptions: FilterOption[] = [
  {
    value: "all",
    label: "Любая редкость",
    icon: Sparkles,
    color: "text-violet-600",
    background: "bg-violet-50"
  },
  {
    value: "common",
    label: "Обычные",
    icon: Shield,
    color: "text-slate-600",
    background: "bg-slate-100"
  },
  {
    value: "rare",
    label: "Редкие",
    icon: Star,
    color: "text-blue-600",
    background: "bg-blue-50"
  },
  {
    value: "epic",
    label: "Эпические",
    icon: Gem,
    color: "text-violet-600",
    background: "bg-violet-50"
  },
  {
    value: "legendary",
    label: "Легендарные",
    icon: Crown,
    color: "text-amber-600",
    background: "bg-amber-50"
  }
];

export function AchievementFilter({
  label,
  value,
  onChange,
  options,
  type
}: AchievementFilterProps) {
  const [isOpen, setIsOpen] = useState(false);

  const selectedOption =
    options.find((option) => option.value === value) ?? options[0];

  const SelectedIcon = selectedOption.icon;

  return (
    <div className="relative min-w-0 flex-1">
      <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-gray-500">
        {label}
      </label>

      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        className={`flex w-full items-center justify-between gap-3 rounded-xl border bg-gray-50 px-4 py-3 text-left transition-all hover:border-violet-300 hover:bg-white focus:outline-none focus:ring-4 focus:ring-violet-500/10 ${
          isOpen
            ? "border-violet-400 bg-white ring-4 ring-violet-500/10"
            : "border-gray-200"
        }`}
      >
        <span className="flex min-w-0 items-center gap-3">
          {SelectedIcon && (
            <span
              className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${selectedOption.background} ${selectedOption.color}`}
            >
              <SelectedIcon size={18} />
            </span>
          )}

          <span className="truncate text-sm font-semibold text-gray-800">
            {selectedOption.label}
          </span>
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 text-gray-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-violet-500" : ""
          }`}
        />
      </button>

      {isOpen && (
        <>
          <button
            type="button"
            aria-label="Закрыть список"
            className="fixed inset-0 z-20 cursor-default"
            onClick={() => setIsOpen(false)}
          />

          <div className="absolute left-0 top-full z-30 mt-2 w-full overflow-hidden rounded-2xl border border-gray-100 bg-white p-2 shadow-xl shadow-gray-200/70">
            <div className="mb-1 px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-gray-400">
              {type === "category"
                ? "Выбери категорию"
                : "Выбери редкость"}
            </div>

            <div className="space-y-1">
              {options.map((option) => {
                const OptionIcon = option.icon;
                const isSelected = option.value === value;

                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      onChange(option.value);
                      setIsOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-all ${
                      isSelected
                        ? "bg-violet-50"
                        : "hover:bg-gray-50"
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      {OptionIcon && (
                        <span
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${option.background} ${option.color}`}
                        >
                          <OptionIcon size={17} />
                        </span>
                      )}

                      <span
                        className={`truncate text-sm font-semibold ${
                          isSelected
                            ? "text-violet-700"
                            : "text-gray-700"
                        }`}
                      >
                        {option.label}
                      </span>
                    </span>

                    {isSelected && (
                      <Check
                        size={17}
                        className="shrink-0 text-violet-600"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export { categoryOptions, rarityOptions };
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Check,
  Eye,
  Sparkles,
  WandSparkles,
  FileText,
  Layers3,
  Plus,
  Minus,
  ImagePlus,
  X,
} from "lucide-react";
import type { IdeaDraft, IdeaVersionType } from "@/types/idea";

interface PublicationStepProps {
  draft: IdeaDraft;
  answers: Record<string, string>;
  additionalAnswers: Record<string, string>;
  selectedVersion: IdeaVersionType;
  onSelectVersion: (version: IdeaVersionType) => void;
  onContentChange: (content: ContentBlock[]) => void;
  improvedVersion: ImprovedIdea | null;
  initialImages: string[];
  onImagesChange: (images: string[]) => void;
}

interface ContentBlock {
  id: string;
  title: string;
  source: "original" | "improved";
  text: string;
  images?: string[];
}

interface AttachedImage {
  id: string;
  name: string;
  src: string;
}

interface ImprovedIdea {
  title: string;
  description: string;
  problem: string;
  solution: string;
  valueProposition: string;
  targetAudience: string;
  keyFeatures: string[];
  businessModel: string;
  differentiation: string;
  developmentPlan: string[];
}

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

export function PublicationStep({
  draft,
  answers,
  improvedVersion,
  selectedVersion,
  onSelectVersion,
  onContentChange,
  initialImages,
  onImagesChange,
}: PublicationStepProps) {
  const [preview, setPreview] = useState(true);
  const [mixedSelection, setMixedSelection] = useState<string[] | null>(
    null
  );
  
  const [images, setImages] = useState<AttachedImage[]>(() =>
    initialImages.map((url, index) => ({
      id: `saved-${index}`,
      name: `Изображение ${index + 1}`,
      src: url,
    }))
  );

  const [imageError, setImageError] = useState("");
  const [uploading, setUploading] = useState(false);

  const primaryAnswers = useMemo(
    () => Object.values(answers).filter((answer) => answer.trim()),
    [answers]
  );

  const contentBlocks = useMemo<ContentBlock[]>(() => {
  const blocks: ContentBlock[] = [
      {
        id: "original-description",
        title: "Описание исходной идеи",
        source: "original",
        text: draft.description
      },
      ...Object.entries(answers)
        .filter(([, value]) => value.trim())
        .map(([key, value]) => ({
          id: `original-answer-${key}`,
          title: `Ответ: ${key}`,
          source: "original" as const,
          text: value
        }))
    ];

    if (improvedVersion) {
      blocks.push(
        {
          id: "improved-description",
          title: "Описание улучшенной идеи",
          source: "improved",
          text: improvedVersion.description
        },
        {
          id: "improved-problem",
          title: "Проблема",
          source: "improved",
          text: improvedVersion.problem
        },
        {
          id: "improved-solution",
          title: "Предлагаемое решение",
          source: "improved",
          text: improvedVersion.solution
        },
        {
          id: "improved-value",
          title: "Ценностное предложение",
          source: "improved",
          text: improvedVersion.valueProposition
        },
        {
          id: "improved-audience",
          title: "Целевая аудитория",
          source: "improved",
          text: improvedVersion.targetAudience
        },
        {
          id: "improved-features",
          title: "Ключевые возможности",
          source: "improved",
          text: improvedVersion.keyFeatures.join("\n")
        },
        {
          id: "improved-business",
          title: "Бизнес-модель",
          source: "improved",
          text: improvedVersion.businessModel
        },
        {
          id: "improved-differentiation",
          title: "Конкурентные преимущества",
          source: "improved",
          text: improvedVersion.differentiation
        },
        {
          id: "improved-plan",
          title: "План развития",
          source: "improved",
          text: improvedVersion.developmentPlan.join("\n")
        }
      );
    }

    return blocks.filter((block) => block.text.trim().length > 0);
  }, [draft.description, answers, improvedVersion]);

  const selectedMixedBlocks =
    mixedSelection ?? contentBlocks.map((block) => block.id);

  const mixedContent = contentBlocks.filter((block) =>
    selectedMixedBlocks.includes(block.id)
  );

  const versions = [
    {
      id: "original" as const,
      title: "Оригинальная",
      description: "Публикация вашей идеи без изменений.",
      icon: FileText,
      content: contentBlocks.filter(
        (block) => block.source === "original"
      ),
    },
    {
      id: "improved" as const,
      title: "Улучшенная",
      description:
        "Версия идеи, доработанная искусственным интеллектом.",
      icon: WandSparkles,
      content: contentBlocks.filter(
        (block) => block.source === "improved"
      ),
    },
    {
      id: "mixed" as const,
      title: "Смешанная",
      description:
        "Соберите собственную версию из оригинальных и улучшенных блоков.",
      icon: Layers3,
      content: mixedContent,
    },
  ];

  const selected = versions.find(
    (version) => version.id === selectedVersion
  );

  useEffect(() => {
    onContentChange(selected?.content ?? []);
    }, [
    selectedVersion,
    mixedSelection,
    draft,
    answers,
    onContentChange
  ]);

  useEffect(() => {
    onImagesChange(images.map((image) => image.src));
  }, [images, onImagesChange]);

  const handleImageUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(event.target.files ?? []);

    setImageError("");

    const availableSlots = MAX_IMAGES - images.length;

    if (files.length > availableSlots) {
      setImageError(
        `Можно прикрепить не более ${MAX_IMAGES} фотографий.`
      );
    }

    const filesToUpload = files.slice(0, availableSlots);

    if (filesToUpload.length === 0) {
      event.target.value = "";
      return;
    }

    setUploading(true);

    try {
      for (const file of filesToUpload) {
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
          setImageError("Поддерживаются только JPEG, PNG и WebP.");
          continue;
        }

        if (file.size === 0 || file.size > MAX_IMAGE_SIZE) {
          setImageError(
            `Файл "${file.name}" должен быть размером не более 5 МБ.`
          );
          continue;
        }

        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/ideas/images", {
          method: "POST",
          body: formData,
        });

        const result = await response.json();

        if (!response.ok) {
          setImageError(result.error || `Не удалось загрузить "${file.name}".`);
          continue;
        }
        setImages((current) => [
          ...current,
          {
            id: `${Date.now()}-${Math.random()}`,
            name: file.name,
            src: result.url,
          },
        ]);
      }
    } catch {
      setImageError("Ошибка соединения при загрузке изображений.");
    } finally {
      setUploading(false);
      event.target.value = "";
    }
  };

  const removeImage = (imageId: string) => {
    setImages((current) =>
      current.filter((image) => image.id !== imageId)
    );
    setImageError("");
  };

  const toggleBlock = (blockId: string) => {
    setMixedSelection((current) => {
      const currentSelection =
        current ?? contentBlocks.map((block) => block.id);

      if (currentSelection.includes(blockId)) {
        return currentSelection.filter((id) => id !== blockId);
      }

      return [...currentSelection, blockId];
    });
  };

  const selectAllBlocks = () => {
    setMixedSelection(contentBlocks.map((block) => block.id));
  };

  const clearAllBlocks = () => {
    setMixedSelection([]);
  };

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-violet-600">
          <Sparkles size={16} />
          Финальный этап
        </div>

        <h2 className="text-2xl font-bold text-gray-900">
          Подготовьте идею к публикации
        </h2>

        <p className="mt-2 text-sm text-gray-500">
          Выберите формат представления проекта. Вы можете оставить
          оригинал, использовать улучшенную версию или собрать свою.
        </p>
      </div>

      {/* Выбор версии */}
      <div className="grid gap-4 md:grid-cols-3">
        {versions.map((version) => {
          const Icon = version.icon;
          const isSelected = selectedVersion === version.id;

          return (
            <button
              key={version.id}
              type="button"
              onClick={() => onSelectVersion(version.id)}
              className={`relative rounded-2xl border p-5 text-left transition-all ${
                isSelected
                  ? "border-violet-500 bg-violet-50 shadow-md shadow-violet-100"
                  : "border-gray-200 bg-white hover:border-violet-200 hover:shadow-sm"
              }`}
            >
              {isSelected && (
                <span className="absolute right-4 top-4 flex h-6 w-6 items-center justify-center rounded-full bg-violet-600 text-white">
                  <Check size={14} />
                </span>
              )}

              <div
                className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl ${
                  isSelected
                    ? "bg-violet-600 text-white"
                    : "bg-violet-50 text-violet-600"
                }`}
              >
                <Icon size={22} />
              </div>

              <h3 className="font-bold text-gray-900">
                {version.title}
              </h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                {version.description}
              </p>
            </button>
          );
        })}
      </div>

      {/* Конструктор смешанной версии */}
      {selectedVersion === "mixed" && (
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
          <div className="border-b border-gray-100 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <Layers3 size={19} className="text-violet-600" />
                  <h3 className="font-bold text-gray-900">
                    Конструктор публикации
                  </h3>
                </div>

                <p className="mt-1 text-sm text-gray-500">
                  Выберите блоки, которые хотите оставить в своей идее.
                </p>
              </div>

              <span className="rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700">
                {selectedMixedBlocks.length} из {contentBlocks.length}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={selectAllBlocks}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-violet-300 hover:text-violet-700"
              >
                <Check size={14} />
                Выбрать все
              </button>

              <button
                type="button"
                onClick={clearAllBlocks}
                className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-600 transition hover:border-red-200 hover:text-red-600"
              >
                <Minus size={14} />
                Очистить
              </button>
            </div>
          </div>

          <div className="space-y-3 p-5">
            {contentBlocks.map((block, index) => {
              const isActive = selectedMixedBlocks.includes(block.id);
              const isOriginal = block.source === "original";

              return (
                <button
                  key={block.id}
                  type="button"
                  onClick={() => toggleBlock(block.id)}
                  className={`w-full rounded-xl border p-4 text-left transition-all ${
                    isActive
                      ? "border-violet-300 bg-violet-50/60"
                      : "border-gray-200 bg-white opacity-70 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border transition ${
                        isActive
                          ? "border-violet-600 bg-violet-600 text-white"
                          : "border-gray-300 bg-white text-transparent"
                      }`}
                    >
                      <Check size={14} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                          {index + 1}. {block.title}
                        </span>

                        <span
                          className={`rounded-full px-2 py-1 text-[10px] font-semibold ${
                            isOriginal
                              ? "bg-gray-100 text-gray-600"
                              : "bg-violet-100 text-violet-700"
                          }`}
                        >
                          {isOriginal ? "Оригинал" : "Улучшенная"}
                        </span>
                      </div>

                      <p className="whitespace-pre-wrap text-sm leading-6 text-gray-600">
                        {block.text}
                      </p>
                    </div>

                    <div className="hidden shrink-0 sm:block">
                      {isActive ? (
                        <Minus size={16} className="text-violet-500" />
                      ) : (
                        <Plus size={16} className="text-gray-400" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="border-t border-gray-100 bg-gray-50 px-5 py-4">
            <p className="text-xs leading-5 text-gray-500">
              Нажмите на блок, чтобы добавить его в публикацию или
              убрать из неё. Изменения сразу отразятся в предпросмотре.
            </p>
          </div>
        </div>
      )}

      {/* Прикрепление фотографий */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <ImagePlus size={21} />
          </div>

          <div className="flex-1">
            <h3 className="font-bold text-gray-900">
              Фотографии проекта
            </h3>

            <p className="mt-1 text-sm leading-6 text-gray-500">
              Добавьте изображения, которые помогут лучше представить
              вашу идею. Они появятся в предпросмотре публикации.
            </p>
          </div>
        </div>

        <div className="mt-5">
          <label
            htmlFor="publication-images"
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-7 text-center transition ${
              images.length >= MAX_IMAGES
                ? "cursor-not-allowed border-gray-200 bg-gray-50 opacity-60"
                : "border-violet-200 bg-violet-50/40 hover:border-violet-400 hover:bg-violet-50"
            }`}
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-white text-violet-600 shadow-sm">
              <ImagePlus size={22} />
            </div>

            <span className="text-sm font-semibold text-gray-800">
              {uploading
                ? "Загрузка изображений..."
                : "Нажмите, чтобы прикрепить фотографии"}
            </span>

            <span className="mt-1 text-xs text-gray-500">
              До 5 изображений, размер каждого — не более 5 МБ
            </span>

            <input
              id="publication-images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading || images.length >= MAX_IMAGES}
              onChange={handleImageUpload}
              className="hidden"
            />
          </label>

          {imageError && (
            <p className="mt-3 text-sm text-red-600">{imageError}</p>
          )}

          {images.length > 0 && (
            <div className="mt-5">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-gray-800">
                  Прикреплено фотографий
                </p>

                <span className="text-xs font-medium text-violet-600">
                  {images.length} / {MAX_IMAGES}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
                {images.map((image) => (
                  <div
                    key={image.id}
                    className="group relative overflow-hidden rounded-xl border border-gray-200 bg-gray-50"
                  >
                    <img
                      src={image.src}
                      alt={image.name}
                      className="aspect-square w-full object-cover"
                    />

                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      aria-label={`Удалить ${image.name}`}
                      className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-gray-700 shadow-sm transition hover:bg-red-500 hover:text-white"
                    >
                      <X size={15} />
                    </button>

                    <div className="truncate px-2 py-2 text-xs text-gray-500">
                      {image.name}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Предпросмотр */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-gray-900">
              Предпросмотр публикации
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Выбрана версия: {selected?.title}
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPreview((value) => !value)}
            className="btn-secondary inline-flex items-center gap-2"
          >
            <Eye size={16} />
            {preview ? "Скрыть предпросмотр" : "Посмотреть"}
          </button>
        </div>

        {preview && selected && (
          <div className="mt-5 rounded-xl bg-gray-50 p-5">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="badge">
                {draft.category || "Без категории"}
              </span>

              <span className="text-xs text-gray-400">
                Предварительный просмотр
              </span>
            </div>

            <h4 className="text-xl font-bold text-gray-900">
              {draft.title || "Название вашей идеи"}
            </h4>

            <div className="mt-4 space-y-3">
              {selected.content.length > 0 ? (
                selected.content.map((block, index) => (
                  <div
                    key={block.id}
                    className="rounded-xl border border-gray-100 bg-white p-4"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-xs font-bold text-violet-700">
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <h5 className="text-sm font-bold text-gray-900">
                        {block.title}
                      </h5>
                    </div>

                    <p className="whitespace-pre-wrap text-sm leading-7 text-gray-600">
                      {block.text}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-sm text-gray-400">
                  Пока не выбрано ни одного блока.
                </p>
              )}
            </div>

            {/* Фотографии в предпросмотре */}
            {images.length > 0 && (
              <div className="mt-6">
                <h5 className="mb-3 text-sm font-semibold text-gray-800">
                  Фотографии проекта
                </h5>

                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {images.map((image) => (
                    <div
                      key={image.id}
                      className="overflow-hidden rounded-xl border border-gray-200 bg-white"
                    >
                      <img
                        src={image.src}
                        alt={image.name}
                        className="aspect-[4/3] w-full object-cover"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {draft.tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {draft.tags.map((tag) => (
                  <span key={tag} className="badge">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
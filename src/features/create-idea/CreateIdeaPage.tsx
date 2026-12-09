"use client";
import { AdditionalQuestions } from "./AdditionalQuestions";
import { useEffect, useMemo, useState } from "react";
import { authClient } from "@/lib/auth-client";
import { useAuthModal } from "@/components/auth/AuthProvider";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Lightbulb,
  Plus,
  Sparkles,
  X,
  ClipboardList,
  Target,
  AlertCircle
} from "lucide-react";

import type {
  IdeaDraft, IdeaVersionType
} from "@/types/idea";

import { PublicationStep } from "./PublicationStep";
import { ideaCategories, ideaSteps } from "./constants";
import { ideaCriteria } from "@/services/mock/idea-criteria";

import {
  createIdeaProjectId,
  getIdeaProject,
  saveIdeaProject
} from "./idea-storage";

const initialDraft: IdeaDraft = {
  title: "",
  description: "",
  category: "",
  tags: []
};

interface AdditionalQuestion {
  id: string;
  title: string;
  description: string;
  placeholder: string;
  category: string;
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

interface AnalysisCriterion {
  id: string;
  score: number;
  maxScore: number;
  feedback: string;
}

interface IdeaAnalysis {
  totalScore: number;
  maxScore: number;
  criteria: AnalysisCriterion[];
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  sourceHash: string;
  model?: string | null;
}

export function CreateIdeaPage() {
  const { data: session, isPending } = authClient.useSession();
  const { requireAuth } = useAuthModal();
  const isAuthenticated = Boolean(session?.user);
  const [step, setStep] = useState(1);
  const [publicationImages, setPublicationImages] = useState<string[]>([]);
  const [hasLoadedAdditionalQuestions, setHasLoadedAdditionalQuestions] = useState(false);
  async function requestAdditionalQuestions(
    projectId: string
  ): Promise<AdditionalQuestion[]> {
    const response = await fetch(
      `/api/ideas/${projectId}/questions`,
      { method: "POST" }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.error ?? "Не удалось получить вопросы от ИИ"
      );
    }

    if (!Array.isArray(result.questions)) {
      throw new Error("Некорректный ответ сервера");
    }

    return result.questions;
  }

  async function requestImprovedIdea(
    projectId: string
  ): Promise<ImprovedIdea> {
    const response = await fetch(
      `/api/ideas/${projectId}/improvement`,
      { method: "POST" }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.error ?? "Не удалось улучшить идею"
      );
    }

    if (!result.version || typeof result.version !== "object") {
      throw new Error("Gemini вернул некорректную версию идеи");
    }

    return result.version as ImprovedIdea;
  }

  async function requestIdeaAnalysis(
    projectId: string
  ): Promise<IdeaAnalysis> {
    const response = await fetch(
      `/api/ideas/${projectId}/analysis`,
      { method: "POST" }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result?.error ?? "Не удалось проанализировать идею"
      );
    }

    if (!result.analysis || typeof result.analysis !== "object") {
      throw new Error("Сервер вернул некорректный анализ");
    }

    return result.analysis as IdeaAnalysis;
  }

  const [draft, setDraft] = useState<IdeaDraft>(initialDraft);
  interface PublicationSection {
    id: string;
    title: string;
    source: "original" | "improved";
    text: string;
  }

  const [publicationContent, setPublicationContent] = useState<
    PublicationSection[]
  >([]);
  const [tagInput, setTagInput] = useState("");
  const [additionalQuestions, setAdditionalQuestions] = useState<
    AdditionalQuestion[]
  >([]);

  const [analysis, setAnalysis] = useState<IdeaAnalysis | null>(null);
  const [isGeneratingAnalysis, setIsGeneratingAnalysis] = useState(false);
  const [analysisError, setAnalysisError] = useState("");
  const [hasLoadedAnalysis, setHasLoadedAnalysis] = useState(false);
  const [analysisRetry, setAnalysisRetry] = useState(0);

  const [improvedVersion, setImprovedVersion] =
    useState<ImprovedIdea | null>(null);

  const [isGeneratingImprovement, setIsGeneratingImprovement] =
    useState(false);

  const [improvementError, setImprovementError] = useState("");
  const [hasLoadedImprovement, setHasLoadedImprovement] =
    useState(false);

  const [improvementRetry, setImprovementRetry] = useState(0);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [questionsError, setQuestionsError] = useState("");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [selectedVersion, setSelectedVersion] =
  useState<IdeaVersionType>("improved");
  const router = useRouter();

  const [additionalAnswers, setAdditionalAnswers] = useState<
    Record<string, string>
  >({});

  const [projectId, setProjectId] = useState("");
  const [projectCreatedAt, setProjectCreatedAt] = useState("");
  const [isProjectLoaded, setIsProjectLoaded] = useState(false);


  const completedCriteria = useMemo(
    () =>
      ideaCriteria.filter(
        (criterion) => (answers[criterion.id] ?? "").trim().length >= 10
      ).length,
    [answers]
  );

  const completionPercent = Math.round(
    (completedCriteria / ideaCriteria.length) * 100
  );


    const updateAdditionalAnswer = (
        questionId: string,
        value: string
      ) => {
        setAdditionalAnswers((current) => ({
            ...current,
            [questionId]: value
        }));
    };

    useEffect(() => {
      if (isPending) return;

      if (!isAuthenticated) {
        requireAuth();
        return;
      }
      const params = new URLSearchParams(window.location.search);
      const requestedProjectId = params.get("draftId");

      if (requestedProjectId) {
        const savedProject = getIdeaProject(requestedProjectId);

        if (savedProject) {
          setProjectId(savedProject.id);
          setProjectCreatedAt(savedProject.createdAt);

          setDraft({
            title: savedProject.title ?? "",
            description: savedProject.description ?? "",
            category: savedProject.category ?? "",
            tags: savedProject.tags ?? []
          });

          setAnswers(savedProject.answers ?? {});
          setAdditionalAnswers(savedProject.additionalAnswers ?? {});
          setSelectedVersion(savedProject.selectedVersion ?? "improved");
          setPublicationContent(savedProject.publicationSections ?? []);
          setPublicationImages(savedProject.publicationImages ?? []);

          const savedStep = Number(savedProject.currentStep) || 1;
          setStep(Math.min(Math.max(savedStep, 1), 5));

          setIsProjectLoaded(true);
          return;
        }
      }

      setProjectId(createIdeaProjectId());
      setProjectCreatedAt(new Date().toISOString());
      setStep(1);

      setIsProjectLoaded(true);
    }, [isPending, isAuthenticated, requireAuth]);


    useEffect(() => {
      if (
        !isProjectLoaded ||
        !projectId ||
        step !== 3 ||
        hasLoadedAdditionalQuestions
      ) {
        return;
      }

      let cancelled = false;

      const loadQuestions = async () => {
        setIsGeneratingQuestions(true);
        setQuestionsError("");

        try {
          const questions = await requestAdditionalQuestions(projectId);

          if (cancelled) return;

          setAdditionalQuestions(questions);
          setHasLoadedAdditionalQuestions(true);

          if (questions.length === 0) {
            setStep(4);
          }
        } catch (error) {
          if (cancelled) return;

          console.error("Ошибка загрузки вопросов:", error);

          setQuestionsError(
            error instanceof Error
              ? error.message
              : "Не удалось загрузить вопросы"
          );
        } finally {
          if (!cancelled) {
            setIsGeneratingQuestions(false);
          }
        }
      };

      loadQuestions();

      return () => {
        cancelled = true;
      };
    }, [
      isProjectLoaded,
      projectId,
      step,
      hasLoadedAdditionalQuestions
    ]);

    useEffect(() => {
      if (
        !isProjectLoaded ||
        !projectId ||
        step !== 4 ||
        hasLoadedAnalysis
      ) {
        return;
      }

      let cancelled = false;

      const generateAnalysis = async () => {
        setIsGeneratingAnalysis(true);
        setAnalysisError("");

        try {
          const existingProject = getIdeaProject(projectId);

          const projectToSave = {
            ...(existingProject ?? {}),
            id: projectId,
            title: draft.title,
            description: draft.description,
            category: draft.category,
            tags: draft.tags,
            answers,
            additionalAnswers,
            selectedVersion,
            publicationContent: publicationContent.map((section) => section.text),
            publicationSections: publicationContent,
            publicationImages,
            currentStep: 4,
            createdAt: projectCreatedAt,
            updatedAt: new Date().toISOString(),
            status: existingProject?.status ?? "draft",
            publishedAt: existingProject?.publishedAt,
            publicationVersionTitle:
              existingProject?.publicationVersionTitle
          };

          saveIdeaProject(projectToSave);

          const saveResponse = await fetch("/api/ideas", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(projectToSave)
          });

          if (!saveResponse.ok) {
            throw new Error("Не удалось сохранить ответы проекта");
          }

          const result = await requestIdeaAnalysis(projectId);

          if (cancelled) return;

          setAnalysis(result);
          setHasLoadedAnalysis(true);
        } catch (error) {
          if (cancelled) return;

          console.error("Ошибка анализа идеи:", error);

          setAnalysisError(
            error instanceof Error
              ? error.message
              : "Не удалось проанализировать идею"
          );
        } finally {
          if (!cancelled) {
            setIsGeneratingAnalysis(false);
          }
        }
      };

      generateAnalysis();

      return () => {
        cancelled = true;
      };
    }, [
      isProjectLoaded,
      projectId,
      step,
      hasLoadedAnalysis,
      analysisRetry
    ]);


    useEffect(() => {
      if (
        !isProjectLoaded ||
        !projectId ||
        step !== 5 ||
        hasLoadedImprovement
      ) {
        return;
      }

      let cancelled = false;

      const generateImprovement = async () => {
        setIsGeneratingImprovement(true);
        setImprovementError("");

        try {
          const existingProject = getIdeaProject(projectId);

          const projectToSave = {
            ...(existingProject ?? {}),
            id: projectId,
            title: draft.title,
            description: draft.description,
            category: draft.category,
            tags: draft.tags,
            answers,
            additionalAnswers,
            selectedVersion,
            publicationContent: publicationContent.map((section) => section.text),
            publicationSections: publicationContent,
            publicationImages,
            currentStep: 5,
            createdAt: projectCreatedAt,
            updatedAt: new Date().toISOString(),
            status: existingProject?.status ?? "draft",
            publishedAt: existingProject?.publishedAt,
            publicationVersionTitle:
              existingProject?.publicationVersionTitle
          };

          saveIdeaProject(projectToSave);

          const saveResponse = await fetch("/api/ideas", {
            method: "POST",
            headers: {
              "Content-Type": "application/json"
            },
            body: JSON.stringify(projectToSave)
          });

          if (!saveResponse.ok) {
            throw new Error("Не удалось сохранить ответы проекта");
          }

          const version = await requestImprovedIdea(projectId);

          if (cancelled) return;

          setImprovedVersion(version);
          setHasLoadedImprovement(true);
        } catch (error) {
          if (cancelled) return;

          console.error("Ошибка улучшения идеи:", error);

          setImprovementError(
            error instanceof Error
              ? error.message
              : "Не удалось улучшить идею"
          );
        } finally {
          if (!cancelled) {
            setIsGeneratingImprovement(false);
          }
        }
      };

      generateImprovement();

      return () => {
        cancelled = true;
      };
    }, [
      isProjectLoaded,
      projectId,
      step,
      hasLoadedImprovement,
      improvementRetry
    ]);


  const canContinue = useMemo(() => {
    if (step === 1) {
      return (
        draft.title.trim().length >= 5 &&
        draft.description.trim().length >= 30 &&
        draft.category !== ""
      );
    }

    if (step === 2) {
      return completedCriteria === ideaCriteria.length;
    }

    return true;
  }, [step, draft, completedCriteria]);

  const updateDraft = <K extends keyof IdeaDraft>(
    field: K,
    value: IdeaDraft[K]
  ) => {
    setDraft((current) => ({
      ...current,
      [field]: value
    }));
  };

  const updateAnswer = (criterionId: string, answer: string) => {
    setAnswers((current) => ({
      ...current,
      [criterionId]: answer
    }));
  };

  const addTag = () => {
    const tag = tagInput.trim().replace(/^#/, "");

    if (!tag || draft.tags.includes(tag) || draft.tags.length >= 5) {
      return;
    }

    updateDraft("tags", [...draft.tags, tag]);
    setTagInput("");
  };

  const removeTag = (tag: string) => {
    updateDraft(
      "tags",
      draft.tags.filter((item) => item !== tag)
    );
  };

  
  const handleContinue = async () => {
    console.log("handleContinue вызван", {
      step,
      canContinue,
      isGeneratingQuestions,
      projectId,
      projectCreatedAt
    });
    if (!canContinue || isGeneratingQuestions) return;

    if (step !== 2) {
      setStep((current) =>
        Math.min(current + 1, ideaSteps.length)
      );
      return;
    }

    if (!projectId || !projectCreatedAt) {
      console.log("Проверка перед сохранением пройдена");
      setQuestionsError("Не удалось определить проект");
      return;
    }

    setIsGeneratingQuestions(true);
    setQuestionsError("");

    try {
      const existingProject = getIdeaProject(projectId);

      const projectToSave = {
        ...(existingProject ?? {}),
        id: projectId,
        title: draft.title,
        description: draft.description,
        category: draft.category,
        tags: draft.tags,
        answers,
        additionalAnswers,
        selectedVersion,
        publicationContent: publicationContent.map((section) => section.text),
        publicationSections: publicationContent,
        publicationImages,
        currentStep: 2,
        createdAt: projectCreatedAt,
        updatedAt: new Date().toISOString(),
        status: existingProject?.status ?? "draft",
        publishedAt: existingProject?.publishedAt,
        publicationVersionTitle:
          existingProject?.publicationVersionTitle
      };

      saveIdeaProject(projectToSave);

      const saveResponse = await fetch("/api/ideas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(projectToSave)
      });

      if (!saveResponse.ok) {
        throw new Error("Не удалось сохранить анкету");
      }

      console.log("Анкета успешно сохранена, запрашиваем вопросы");

      const questions = await requestAdditionalQuestions(projectId);
      console.log("Отправляем запрос дополнительных вопросов:", projectId);
      setAdditionalQuestions(questions);

      setStep(questions.length > 0 ? 3 : 4);
    } catch (error) {
      console.error("Ошибка генерации вопросов:", error);

      setQuestionsError(
        error instanceof Error
          ? error.message
          : "Не удалось подготовить дополнительные вопросы"
      );
    } finally {
      setIsGeneratingQuestions(false);
    }
  };


  const handleBack = () => {
    setStep((current) => Math.max(current - 1, 1));
  };

  
  useEffect(() => {
    if (!isProjectLoaded || !projectId || !projectCreatedAt) {
      return;
    }

    const timeout = window.setTimeout(() => {
      const existingProject = getIdeaProject(projectId);

      const projectToSave = {
        ...(existingProject ?? {}),
        id: projectId,
        title: draft.title,
        description: draft.description,
        category: draft.category,
        tags: draft.tags,
        answers,
        additionalAnswers,
        selectedVersion,
        publicationContent: publicationContent.map((section) => section.text),
        publicationSections: publicationContent,
        publicationImages,
        currentStep: step,
        createdAt: projectCreatedAt,
        updatedAt: new Date().toISOString(),
        status: existingProject?.status ?? "draft",
        publishedAt: existingProject?.publishedAt,
        publicationVersionTitle: existingProject?.publicationVersionTitle
      };

      saveIdeaProject(projectToSave);

      fetch("/api/ideas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(projectToSave)
      })
        .then(async (response) => {
          if (!response.ok) {
            const result = await response.json().catch(() => null);

            throw new Error(
              result?.error ?? "Ошибка сохранения проекта"
            );
          }
        })
        .catch((error) => {
          console.error("Ошибка синхронизации проекта:", error);
        });
    }, 500);

    return () => window.clearTimeout(timeout);
    }, [
      isProjectLoaded,
      projectId,
      projectCreatedAt,
      draft,
      answers,
      additionalAnswers,
      selectedVersion,
      publicationContent,
      publicationImages,
      step
    ]);


  const handlePreparePublication = async () => {
    if (!projectId || !projectCreatedAt) {
      return;
    }

    try {
      const projectData = {
        id: projectId,
        title: draft.title,
        description: draft.description,
        category: draft.category,
        tags: draft.tags,
        publicationImages,
        answers,
        additionalAnswers,
        selectedVersion,
        publicationContent: publicationContent.map(
          (section) => section.text
        ),
        publicationSections: publicationContent,
        currentStep: step,
        createdAt: projectCreatedAt,
        updatedAt: new Date().toISOString(),
        status: "draft",
        publishedAt: null
      };

      const saveResponse = await fetch("/api/ideas", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(projectData)
      });

      const saveResult = await saveResponse.json();

      if (!saveResponse.ok) {
        throw new Error(
          saveResult.error || "Не удалось сохранить проект"
        );
      }

      const publishResponse = await fetch(
        `/api/ideas/${projectId}/publish`,
        {
          method: "POST"
        }
      );

      const publishResult = await publishResponse.json();

      if (!publishResponse.ok) {
        throw new Error(
          publishResult.error || "Не удалось опубликовать проект"
        );
      }

      const publishedAt = new Date().toISOString();

      saveIdeaProject({
        ...projectData,
        status: "published",
        publishedAt,
        updatedAt: publishedAt
      });

      router.push(`/ideas/${projectId}`);
    } catch (error) {
      console.error("Ошибка публикации:", error);

      alert(
        error instanceof Error
          ? error.message
          : "Не удалось опубликовать проект"
      );
    }
  };

  if (isPending || !isAuthenticated || !isProjectLoaded) {
    return null;
  }

  return (
    <div className="page-container mx-auto max-w-5xl space-y-8">
      {/* Заголовок */}
      <section>
        <div className="mb-2 flex items-center gap-2 text-violet-600">
          <Sparkles size={17} />
          <span className="text-xs font-bold uppercase tracking-wider">
            Конструктор идей
          </span>
        </div>

        <h1 className="text-3xl font-bold tracking-tight">
          Создай свою идею
        </h1>

        <p className="mt-2 max-w-2xl text-sm text-gray-500">
          Расскажи о своей задумке, проработай её с помощью
          инструментов IdeaForge и найди людей для реализации.
        </p>
      </section>

      {/* Этапы */}
      <section className="surface-card p-5 md:p-6">
        <div className="grid grid-cols-5 gap-2">
          {ideaSteps.map((item, index) => {
            const completed = step > item.id;
            const active = step === item.id;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id < step) setStep(item.id);
                }}
                disabled={item.id > step}
                className="min-w-0 text-left disabled:cursor-not-allowed"
              >
                <div className="mb-3 flex items-center">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                      completed
                        ? "bg-emerald-100 text-emerald-700"
                        : active
                          ? "bg-violet-600 text-white shadow-md shadow-violet-200"
                          : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {completed ? <Check size={17} /> : item.id}
                  </div>

                  {index < ideaSteps.length - 1 && (
                    <div
                      className={`ml-2 h-0.5 flex-1 rounded-full ${
                        completed ? "bg-emerald-300" : "bg-gray-100"
                      }`}
                    />
                  )}
                </div>

                <p
                  className={`truncate text-xs font-bold sm:text-sm ${
                    active ? "text-violet-700" : "text-gray-700"
                  }`}
                >
                  {item.title}
                </p>

                <p className="mt-1 hidden text-[11px] text-gray-400 sm:block">
                  {item.description}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Основной блок */}
      <section className="surface-card overflow-hidden">
        <div className="border-b border-gray-100 px-6 py-5 md:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              {step === 2 ? (
                <ClipboardList size={22} />
              ) : (
                <Lightbulb size={22} />
              )}
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {step === 1
                  ? "Расскажи о своей задумке"
                  : step === 2
                    ? "Детализация идеи"
                    : ideaSteps[step - 1].title}
              </h2>

              <p className="text-xs text-gray-500">
                Этап {step} из {ideaSteps.length}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-7 p-6 md:p-8">
          {/* ЭТАП 1 */}
          {step === 1 && (
            <>
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-800">
                    Название идеи
                    <span className="ml-1 text-rose-500">*</span>
                  </label>
                  <span className="text-xs text-gray-400">
                    {draft.title.length}/80
                  </span>
                </div>

                <input
                  type="text"
                  maxLength={80}
                  value={draft.title}
                  onChange={(event) =>
                    updateDraft("title", event.target.value)
                  }
                  placeholder="Например: Smart Campus — умный университет"
                  className="input-field"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-800">
                    Описание идеи
                    <span className="ml-1 text-rose-500">*</span>
                  </label>
                  <span className="text-xs text-gray-400">
                    {draft.description.length}/1500
                  </span>
                </div>

                <textarea
                  value={draft.description}
                  maxLength={1500}
                  onChange={(event) =>
                    updateDraft("description", event.target.value)
                  }
                  placeholder="Опиши, что ты хочешь создать, какую проблему это решает и как будет работать твоя идея..."
                  rows={7}
                  className="textarea-field"
                />

                <p className="mt-2 text-xs text-gray-400">
                  Минимум 30 символов.
                </p>
              </div>

              <div>
                <label className="mb-3 block text-sm font-semibold text-gray-800">
                  Направление проекта
                  <span className="ml-1 text-rose-500">*</span>
                </label>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {ideaCategories.map((category) => {
                    const selected = draft.category === category;

                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => updateDraft("category", category)}
                        className={`rounded-xl border px-3 py-3 text-left text-xs font-semibold transition sm:text-sm ${
                          selected
                            ? "border-violet-300 bg-violet-50 text-violet-700"
                            : "border-gray-200 bg-white text-gray-600 hover:border-violet-200 hover:bg-violet-50/50"
                        }`}
                      >
                        <span className="flex items-center justify-between gap-2">
                          {category}
                          {selected && <Check size={15} />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-sm font-semibold text-gray-800">
                    Ключевые слова
                  </label>
                  <span className="text-xs text-gray-400">
                    До 5 тегов
                  </span>
                </div>

                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(event) => setTagInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        addTag();
                      }
                    }}
                    placeholder="Например: AI, образование, приложение"
                    className="input-field"
                  />

                  <button
                    type="button"
                    onClick={addTag}
                    disabled={!tagInput.trim() || draft.tags.length >= 5}
                    className="btn-secondary shrink-0 disabled:opacity-40"
                  >
                    <Plus size={17} />
                    Добавить
                  </button>
                </div>

                {draft.tags.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {draft.tags.map((tag) => (
                      <span
                        key={tag}
                        className="inline-flex items-center gap-2 rounded-lg bg-violet-50 px-3 py-2 text-xs font-medium text-violet-700"
                      >
                        #{tag}
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          aria-label={`Удалить тег ${tag}`}
                        >
                          <X size={13} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {/* ЭТАП 2 */}
          {step === 2 && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-violet-100 bg-violet-50/60 p-5">
                <div className="mb-3 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-violet-700">
                      <Target size={18} />
                      <span className="text-sm font-bold">
                        Проработка идеи
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-gray-500">
                      Заполнено критериев: {completedCriteria} из 10
                    </p>
                  </div>

                  <span className="text-xl font-extrabold text-violet-700">
                    {completionPercent}%
                  </span>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full bg-white">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400 transition-all duration-300"
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
              </div>

              <div className="rounded-xl border border-gray-100 bg-gray-50 p-4">
                <p className="text-sm font-semibold text-gray-800">
                  {draft.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-gray-500">
                  {draft.description}
                </p>
              </div>

              {ideaCriteria.map((criterion, index) => {
                const value = answers[criterion.id] ?? "";
                const completed = value.trim().length >= 10;

                return (
                  <div
                    key={criterion.id}
                    className="rounded-2xl border border-gray-200 p-5 transition hover:border-violet-200"
                  >
                    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                            completed
                              ? "bg-emerald-100 text-emerald-700"
                              : "bg-violet-50 text-violet-700"
                          }`}
                        >
                          {completed ? (
                            <CheckCircle2 size={18} />
                          ) : (
                            index + 1
                          )}
                        </div>

                        <div>
                          <h3 className="text-sm font-bold text-gray-900">
                            {criterion.title}
                          </h3>
                          <p className="mt-1 text-xs leading-5 text-gray-500">
                            {criterion.description}
                          </p>
                        </div>
                      </div>

                      <span className="rounded-lg bg-violet-50 px-2.5 py-1 text-xs font-bold text-violet-700">
                        Вес {criterion.weight}%
                      </span>
                    </div>

                    <textarea
                      value={value}
                      onChange={(event) =>
                        updateAnswer(criterion.id, event.target.value)
                      }
                      rows={3}
                      placeholder={criterion.placeholder}
                      className="textarea-field"
                    />

                    <div className="mt-2 flex justify-between text-xs">
                      <span
                        className={
                          completed
                            ? "text-emerald-600"
                            : "text-gray-400"
                        }
                      >
                        {completed ? "Ответ заполнен" : "Минимум 10 символов"}
                      </span>

                      <span className="text-gray-400">
                        {value.length} символов
                      </span>
                    </div>
                  </div>
                );
              })}

              {completedCriteria < ideaCriteria.length && (
                <p className="text-xs text-amber-600">
                  Заполни все 10 критериев, чтобы перейти к дополнительным вопросам.
                </p>
              )}
            </div>
          )}

          {/* ЭТАП 3 */}
        
        {step === 3 && (
          <>
            {isGeneratingQuestions ? (
              <div className="surface-card flex flex-col items-center p-10 text-center">
                <Sparkles
                  size={32}
                  className="mb-4 animate-pulse text-violet-600"
                />

                <h3 className="text-lg font-bold text-gray-900">
                  Анализируем вашу идею
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Нейросеть определяет, какой информации не хватает
                  для дальнейшей проработки.
                </p>
              </div>
            ) : questionsError ? (
              <div className="surface-card p-6 text-center">
                <p className="text-sm text-rose-600">
                  {questionsError}
                </p>

                <button
                  type="button"
                  onClick={() => setHasLoadedAdditionalQuestions(false)}
                  className="btn-primary mt-4"
                >
                  Повторить запрос
                </button>
              </div>
            ) : (
              <AdditionalQuestions
                questions={additionalQuestions}
                answers={additionalAnswers}
                onChange={updateAdditionalAnswer}
              />
            )}
          </>
        )}

          {/* ЭТАП 4 */}

        {step === 4 && (
          <div className="space-y-8">
            {/* Заголовок */}
            <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-transparent to-indigo-500/10 p-6 sm:p-8">
              <div className="absolute -right-16 -top-20 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />

              <div className="relative">
                <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1.5 text-xs font-semibold text-violet-500">
                  <Sparkles className="h-3.5 w-3.5" />
                  AI IDEA ANALYSIS
                </div>

                <h2 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
                  Анализ вашей идеи
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                  Искусственный интеллект оценил исходную концепцию по десяти
                  критериям и подготовил рекомендации для дальнейшего развития.
                </p>
              </div>
            </div>

            {/* Загрузка */}
            {isGeneratingAnalysis && (
              <div className="surface-card relative overflow-hidden rounded-3xl p-10 text-center">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-violet-500/10">
                  <Sparkles className="h-9 w-9 animate-pulse text-violet-500" />
                </div>

                <h3 className="mt-6 text-lg font-semibold">
                  Изучаем вашу идею
                </h3>

                <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
                  Gemini анализирует ответы, оценивает критерии и ищет
                  возможности для развития проекта.
                </p>

                <div className="mx-auto mt-6 h-1.5 max-w-xs overflow-hidden rounded-full bg-violet-500/10">
                  <div className="h-full w-1/2 animate-pulse rounded-full bg-violet-500" />
                </div>
              </div>
            )}

            {/* Ошибка */}
            {analysisError && (
              <div className="rounded-3xl border border-red-500/20 bg-red-500/5 p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500/10">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                  </div>

                  <div>
                    <h3 className="font-semibold text-red-500">
                      Анализ не завершён
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      Возникла проблема при обработке вашей идеи.
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-sm text-muted-foreground">
                  {analysisError}
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setHasLoadedAnalysis(false);
                    setAnalysisRetry((value) => value + 1);
                  }}
                  className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-700"
                >
                  Повторить анализ
                </button>
              </div>
            )}

            {/* Результаты */}
            {analysis && !isGeneratingAnalysis && (
              <div className="space-y-6">
                {/* Общая оценка */}
                <div className="surface-card relative overflow-hidden rounded-3xl p-6 sm:p-8">
                  <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-violet-500/5 blur-3xl" />

                  <div className="relative grid items-center gap-8 md:grid-cols-[auto_1fr]">
                    <div
                      className="mx-auto flex h-48 w-48 items-center justify-center rounded-full p-3 sm:h-52 sm:w-52"
                      style={{
                        background: `conic-gradient(#8b5cf6 ${
                          analysis.maxScore > 0
                            ? Math.min(
                                100,
                                Math.max(
                                  0,
                                  (analysis.totalScore / analysis.maxScore) * 100
                                )
                              )
                            : 0
                        }%, rgba(139, 92, 246, 0.12) 0)`
                      }}
                    >
                      <div className="flex h-full w-full flex-col items-center justify-center rounded-full bg-white dark:bg-violet-950/70">
                        <span className="text-5xl font-black tracking-tight text-violet-600 dark:text-violet-400">
                          {analysis.totalScore}
                        </span>
                        <span className="mt-2 text-sm font-bold text-slate-600 dark:text-slate-300">
                          из {analysis.maxScore} баллов
                        </span>
                      </div>
                    </div>

                    <div className="text-center md:text-left">
                      <div className="inline-flex items-center gap-2 text-sm font-medium text-violet-500">
                        <Target className="h-4 w-4" />
                        Общая оценка
                      </div>

                      <h3 className="mt-3 text-2xl font-bold">
                        Результаты оценки
                      </h3>

                      <p className="mt-2 max-w-lg text-base leading-relaxed text-muted-foreground">
                        Итоговая оценка сформирована на основе анализа десяти
                        критериев. Ниже вы можете изучить каждый показатель,
                        сильные стороны и направления для улучшения.
                      </p>

                      <div className="mt-5 flex flex-wrap justify-center gap-2 md:justify-start">
                        <div className="rounded-xl border border-violet-500/20 bg-violet-500/10 px-3 py-2 text-sm font-medium text-violet-500">
                          10 критериев
                        </div>
                        <div className="rounded-xl border border-border bg-blue-200/45 px-3 py-2 text-sm text-muted-foreground">
                          AI-оценка
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Критерии */}
                <div>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <div>
                      <h3 className="text-xl font-bold">
                        Детальная оценка
                      </h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        Результаты по каждому направлению
                      </p>
                    </div>

                    <div className="rounded-xl bg-violet-500/10 px-3 py-2 text-xs font-semibold text-violet-500">
                      {analysis.criteria.length} показателей
                    </div>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-2">
                    {analysis.criteria.map((criterion, index) => {
                      const definition = ideaCriteria.find(
                        (item) => item.id === criterion.id
                      );

                      const percentage =
                        criterion.maxScore > 0
                          ? Math.min(
                              100,
                              Math.max(
                                0,
                                (criterion.score / criterion.maxScore) * 100
                              )
                            )
                          : 0;

                      return (
                        <div
                          key={criterion.id}
                          className="surface-card group rounded-2xl border border-border/70 p-5 transition duration-200 hover:-translate-y-0.5 hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-500/5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div className="flex min-w-0 items-start gap-3">
                              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-violet-500/10 text-sm font-bold text-violet-500">
                                {String(index + 1).padStart(2, "0")}
                              </div>

                              <div className="min-w-0">
                                <h4 className="font-semibold">
                                  {definition?.title ?? criterion.id}
                                </h4>

                                <p className="mt-1 text-xs text-muted-foreground">
                                  {definition?.description ?? "Оценка критерия"}
                                </p>
                              </div>
                            </div>

                            <div className="shrink-0 text-right">
                              <span className="text-lg font-extrabold text-violet-500">
                                {criterion.score}
                              </span>
                              <span className="text-sm font-medium text-muted-foreground">
                                {" "}/ {criterion.maxScore}
                              </span>
                            </div>
                          </div>

                          <div className="mt-4 h-2 overflow-hidden rounded-full bg-muted">
                            <div
                              className="h-full rounded-full bg-gradient-to-r from-violet-600 to-indigo-500 transition-all duration-1000"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>

                          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                            {criterion.feedback}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Сильные и слабые стороны */}
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 to-transparent p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-500/10">
                        <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                      </div>

                      <div>
                        <h3 className="font-bold text-lg">Сильные стороны</h3>
                        <p className="text-sm text-muted-foreground">
                          Что уже хорошо проработано
                        </p>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-3">
                      {analysis.strengths.map((item, index) => (
                        <li key={index} className="flex gap-3 text-sm leading-relaxed">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-500">
                            ✓
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-3xl border border-orange-500/20 bg-gradient-to-br from-orange-500/10 to-transparent p-6">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-orange-500/10">
                        <AlertCircle className="h-5 w-5 text-orange-500" />
                      </div>

                      <div>
                        <h3 className="font-bold text-lg">Слабые стороны</h3>
                        <p className="text-sm text-muted-foreground">
                          Что требует дополнительной проработки
                        </p>
                      </div>
                    </div>

                    <ul className="mt-5 space-y-3">
                      {analysis.weaknesses.map((item, index) => (
                        <li key={index} className="flex gap-3 text-sm leading-relaxed">
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-xs font-bold text-orange-500">
                            !
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Рекомендации */}
                <div className="relative overflow-hidden rounded-3xl border border-violet-500/20 bg-gradient-to-br from-violet-500/10 via-transparent to-indigo-500/10 p-6 sm:p-7">
                  <div className="absolute -bottom-20 -right-20 h-56 w-56 rounded-full bg-violet-500/10 blur-3xl" />

                  <div className="relative">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15">
                        <Sparkles className="h-6 w-6 text-violet-500" />
                      </div>

                      <div>
                        <h3 className="text-lg font-bold">
                          Рекомендации AI
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Возможные следующие шаги для развития идеи
                        </p>
                      </div>
                    </div>

                    <div className="mt-6 space-y-3">
                      {analysis.recommendations.map((item, index) => {
                        const parts = item.split(/(?<=[.!?])\s+/);
                        const highlightedText = parts[0];
                        const remainingText = parts.slice(1).join(" ");

                        return (
                          <div
                            key={index}
                            className="flex gap-4 rounded-2xl border border-violet-500/50 bg-violet-100/70 p-4 transition dark:text-violet-900 "
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-violet-500/15 text-base font-extrabold text-violet-900 dark:text-violet-900">
                              {index + 1}
                            </div>

                            <p className="pt-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                              <span className="font-bold text-violet-700 dark:text-violet-600">
                                {highlightedText}
                              </span>

                              {remainingText && (
                                <>
                                  {" "}
                                  <span>{remainingText}</span>
                                </>
                              )}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Переход к следующему этапу */}
                <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-violet-100 p-5">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-violet-500/10">
                    <Lightbulb className="h-5 w-5 text-violet-500" />
                  </div>

                  <div>
                    <h4 className="font-semibold text-lg">
                      Анализ завершён
                    </h4>
                    <p className="text-base text-muted-foreground">
                      На следующем этапе AI подготовит улучшенную концепцию
                      вашего проекта.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

          {/* ЭТАП 5 */}
          {step === 5 && (
            <PublicationStep
              draft={draft}
              answers={answers}
              additionalAnswers={additionalAnswers}
              improvedVersion={improvedVersion}
              selectedVersion={selectedVersion}
              onSelectVersion={setSelectedVersion}
              onContentChange={setPublicationContent}
              initialImages={publicationImages}
              onImagesChange={setPublicationImages}
            />
          )}
        </div>

        {/* Нижняя панель */}
        <div className="flex flex-col-reverse justify-between gap-3 border-t border-gray-100 bg-gray-50/60 px-6 py-5 sm:flex-row md:px-8">
          <button
            type="button"
            onClick={handleBack}
            disabled={step === 1}
            className="btn-secondary disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ArrowLeft size={17} />
            Назад
          </button>

          <button
            type="button"
            onClick={
              step === ideaSteps.length
                ? handlePreparePublication
                : handleContinue
            }
            disabled={!canContinue || isGeneratingQuestions}
            className="btn-primary disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isGeneratingQuestions
              ? "Анализируем..."
              : step === ideaSteps.length
                ? "Подготовить публикацию"
                : "Продолжить"}

            <ArrowRight size={17} />
          </button>
        </div>
      </section>
    </div>
  );
}
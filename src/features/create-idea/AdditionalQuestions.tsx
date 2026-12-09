import { CheckCircle2, MessageCircleQuestion, Sparkles } from "lucide-react";

import type { AdditionalQuestion } from "@/services/mock/idea-questions";

interface AdditionalQuestionsProps {
  questions: AdditionalQuestion[];
  answers: Record<string, string>;
  onChange: (questionId: string, value: string) => void;
}

export function AdditionalQuestions({
  questions,
  answers,
  onChange
}: AdditionalQuestionsProps) {
  const completedCount = questions.filter(
    (question) => (answers[question.id] ?? "").trim().length >= 10
  ).length;

  const progress =
    questions.length > 0
      ? Math.round((completedCount / questions.length) * 100)
      : 100;

  if (questions.length === 0) {
    return (
      <div className="surface-card flex flex-col items-center p-10 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500">
          <CheckCircle2 size={28} />
        </div>

        <h3 className="text-lg font-bold text-gray-900">
          Дополнительные вопросы не требуются
        </h3>

        <p className="mt-2 max-w-md text-sm text-gray-500">
          Ваша идея уже содержит достаточно информации для перехода
          к следующему этапу.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="overflow-hidden rounded-2xl border border-purple-100 bg-gradient-to-br from-white via-purple-50 to-blue-50 p-6">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-purple-600 shadow-sm">
            <Sparkles size={23} />
          </div>

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              Давайте раскроем идею глубже
            </h2>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">
              На основе ваших предыдущих ответов мы подготовили
              несколько уточняющих вопросов. Они помогут выявить
              особенности проекта, возможные риски и перспективы.
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <span className="badge">
                <MessageCircleQuestion size={13} />
                {questions.length} вопросов
              </span>

              <span className="text-xs text-gray-500">
                Ответы помогут улучшить итоговый анализ
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="surface-card p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900">
              Ваш прогресс
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Можно пропустить вопрос, если пока нет ответа.
            </p>
          </div>

          <span className="text-sm font-bold text-purple-600">
            {completedCount}/{questions.length}
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-gray-100">
          <div
            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-violet-400 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((question, index) => {
          const value = answers[question.id] ?? "";
          const isCompleted = value.trim().length >= 10;

          return (
            <div
              key={question.id}
              className="surface-card p-5 transition-all duration-200"
            >
              <div className="mb-4 flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-50 text-sm font-bold text-purple-600">
                    {index + 1}
                  </div>

                  <div>
                    <span className="text-xs font-semibold uppercase tracking-wide text-purple-500">
                      {question.category}
                    </span>

                    <h3 className="mt-1 text-base font-bold leading-snug text-gray-900">
                      {question.title}
                    </h3>

                    <p className="mt-1 text-sm text-gray-500">
                      {question.description}
                    </p>
                  </div>
                </div>

                {isCompleted && (
                  <CheckCircle2
                    size={20}
                    className="shrink-0 text-emerald-500"
                  />
                )}
              </div>

              <textarea
                value={value}
                onChange={(event) =>
                  onChange(question.id, event.target.value)
                }
                placeholder={question.placeholder}
                rows={3}
                maxLength={1500}
                className="textarea-field min-h-[110px]"
              />

              <div className="mt-2 flex justify-between text-xs text-gray-400">
                <span>
                  {isCompleted
                    ? "Ответ сохранён"
                    : "Ответ необязательный, но поможет улучшить анализ"}
                </span>

                <span>{value.length}/1500</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-4">
        <p className="text-sm leading-6 text-blue-800">
          <strong>Совет:</strong> не старайтесь написать как можно
          больше. Лучше дать конкретный ответ с примерами,
          фактами и понятными деталями.
        </p>
      </div>
    </div>
  );
}
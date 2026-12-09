import type { IdeaCriterion } from "@/types/idea";

export const ideaCriteria: IdeaCriterion[] = [
  {
    id: "problem",
    title: "Проблема",
    description: "Какую задачу или проблему решает идея?",
    weight: 12,
    placeholder: "Опишите проблему, которую вы хотите решить..."
  },
  {
    id: "context",
    title: "Контекст",
    description: "В какой ситуации возникает эта проблема?",
    weight: 12,
    placeholder: "Расскажите о текущей ситуации..."
  },
  {
    id: "need",
    title: "Потребность",
    description: "Почему эту проблему важно решить?",
    weight: 12,
    placeholder: "Почему решение этой проблемы необходимо?"
  },
  {
    id: "audience",
    title: "Целевая аудитория",
    description: "Кому будет полезен ваш проект?",
    weight: 10,
    placeholder: "Опишите будущих пользователей..."
  },
  {
    id: "resources",
    title: "Доступные ресурсы",
    description: "Какие данные, материалы или ресурсы уже есть?",
    weight: 8,
    placeholder: "Перечислите доступные ресурсы..."
  },
  {
    id: "constraints",
    title: "Ограничения",
    description: "Какие условия могут повлиять на реализацию?",
    weight: 8,
    placeholder: "Например: бюджет, сроки, технологии..."
  },
  {
    id: "result",
    title: "Ожидаемый результат",
    description: "Что должно получиться в итоге?",
    weight: 12,
    placeholder: "Опишите желаемый результат..."
  },
  {
    id: "success",
    title: "Критерии успеха",
    description: "Как вы поймёте, что идея сработала?",
    weight: 10,
    placeholder: "Какие показатели будут означать успех?"
  },
  {
    id: "contact",
    title: "Контакт для связи",
    description: "Как заинтересованные участники смогут связаться с вами?",
    weight: 10,
    placeholder: "Например: Telegram, электронная почта..."
  },
  {
    id: "collaboration",
    title: "Формат взаимодействия",
    description: "Какую помощь или сотрудничество вы ищете?",
    weight: 6,
    placeholder: "Например: разработчик, дизайнер, партнёр..."
  }
];

export const totalCriteriaWeight = ideaCriteria.reduce(
  (total, criterion) => total + criterion.weight,
  0
);
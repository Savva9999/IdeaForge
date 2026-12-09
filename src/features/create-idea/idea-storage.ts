"use client";

import type { IdeaProject } from "@/types/idea";

const STORAGE_KEY = "ideaforge-projects";
const PROJECTS_UPDATED_EVENT = "ideaforge-projects-updated";

function notifyProjectsUpdated() {
  window.dispatchEvent(new Event(PROJECTS_UPDATED_EVENT));
}

export function getIdeaProjects(): IdeaProject[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) {
      return [];
    }

    const projects = JSON.parse(saved);

    return Array.isArray(projects) ? projects : [];
  } catch {
    console.error("Не удалось прочитать сохранённые проекты.");
    return [];
  }
}

export function getIdeaProject(id: string): IdeaProject | null {
  return (
    getIdeaProjects().find((project) => project.id === id) ?? null
  );
}

export function saveIdeaProject(project: IdeaProject): void {
  try {
    const projects = getIdeaProjects();

    const existingIndex = projects.findIndex(
      (item) => item.id === project.id
    );

    if (existingIndex >= 0) {
      projects[existingIndex] = project;
    } else {
      projects.unshift(project);
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
    notifyProjectsUpdated();
  } catch {
    console.error("Не удалось сохранить проект.");
  }
}

export function deleteIdeaProject(id: string): void {
  const projects = getIdeaProjects().filter(
    (project) => project.id !== id
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  notifyProjectsUpdated();
}

export function createIdeaProjectId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
import { Lightbulb } from "lucide-react";

import type { Project } from "@/types/project";
import { ProjectCard } from "./ProjectCard";

interface ProjectGridProps {
  projects: Project[];
  featuredId?: string;
}

export function ProjectGrid({
  projects,
  featuredId
}: ProjectGridProps) {
  if (projects.length === 0) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center rounded-[22px] border border-dashed border-[#DDD9EA] bg-white px-6 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1EDFF] text-[#7655E8]">
          <Lightbulb size={25} />
        </div>

        <h3 className="text-[16px] font-bold text-[#292638]">
          Пока здесь нет идей
        </h3>

        <p className="mt-2 max-w-sm text-[12px] leading-relaxed text-[#9291A3]">
          Попробуй изменить параметры поиска или стань первым, кто поделится своей задумкой.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3 xl:gap-6">
      {projects.map((project) => (
        <ProjectCard
          key={project.id}
          project={project}
          featured={project.id === featuredId}
        />
      ))}
    </div>
  );
}
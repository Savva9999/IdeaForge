import { getIdeaProjects } from "@/features/create-idea/idea-storage";
import { getTotalWrittenComments } from "@/features/projects/project-engagement";

export interface ProfileStats {
  publishedIdeas: number;
  commentsWritten: number;
}

export function getProfileStats(): ProfileStats {
  const projects = getIdeaProjects();

  return {
    publishedIdeas: projects.filter(
      (project) => project.status === "published"
    ).length,

    commentsWritten: getTotalWrittenComments()
  };
}
import type { Project } from "@/lib/types";

export interface ProjectFormValues {
  title: string;
  slug: string;
  description: string;
  repositoryUrl: string;
  liveUrl: string;
  isPublished: boolean;
}

export type ProjectFormErrors = Partial<
  Record<keyof ProjectFormValues, string[]>
>;

export interface ProjectFormState {
  values: ProjectFormValues;
  message?: string;
  errors?: ProjectFormErrors;
}

export function toFormValues(project?: Project): ProjectFormValues {
  return {
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    description: project?.description ?? "",
    repositoryUrl: project?.repositoryUrl ?? "",
    liveUrl: project?.liveUrl ?? "",
    isPublished: project?.isPublished ?? false,
  };
}
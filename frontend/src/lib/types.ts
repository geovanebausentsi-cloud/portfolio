export interface Project {
  id: number;
  title: string;
  slug: string;
  description: string;
  repositoryUrl: string | null;
  liveUrl: string | null;
  isPublished: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
}
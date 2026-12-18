export interface ProjectMedia {
  /** Modelo 3D (.glb) otimizado. */
  modelUrl?: string;
  /** Imagem mostrada enquanto o modelo carrega (PNG/WebP com fundo transparente). */
  posterUrl?: string;
}

// TEMPORÁRIO (Etapa A): na Etapa B isso vem do banco, cadastrado pelo admin.
// A chave é o slug do projeto (o final da URL em /projetos/<slug>).
const PROJECT_MEDIA: Record<string, ProjectMedia> = {
  "portfolio-de-arte": { modelUrl: "/models/flores-web.glb" },
};

export function getProjectMedia(slug: string): ProjectMedia {
  return PROJECT_MEDIA[slug] ?? {};
}
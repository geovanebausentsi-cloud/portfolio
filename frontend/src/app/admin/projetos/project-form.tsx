"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { ProjectFormState } from "./project-form-state";

type ProjectFormAction = (
  state: ProjectFormState,
  formData: FormData,
) => Promise<ProjectFormState>;

interface ProjectFormProps {
  action: ProjectFormAction;
  initialState: ProjectFormState;
  submitLabel: string;
}

const inputClass =
  "rounded border border-zinc-600 bg-zinc-900 px-3 py-2 text-zinc-100";

function FieldErrors({ messages }: { messages?: string[] }) {
  if (!messages?.length) {
    return null;
  }

  return (
    <ul className="text-sm text-red-400">
      {messages.map((message) => (
        <li key={message}>{message}</li>
      ))}
    </ul>
  );
}

export function ProjectForm({
  action,
  initialState,
  submitLabel,
}: ProjectFormProps) {
  const [state, formAction, pending] = useActionState(action, initialState);
  const { values, errors, message } = state;

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <label className="flex flex-col gap-1">
        <span className="text-sm">Título</span>
        <input
          name="title"
          defaultValue={values.title}
          required
          maxLength={120}
          className={inputClass}
        />
        <FieldErrors messages={errors?.title} />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm">Slug</span>
        <input
          name="slug"
          defaultValue={values.slug}
          maxLength={140}
          placeholder="gerado a partir do título"
          className={inputClass}
        />
        <span className="text-xs text-zinc-400">
          Endereço do projeto no site. Deixe vazio para gerar automaticamente.
        </span>
        <FieldErrors messages={errors?.slug} />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm">Descrição</span>
        <textarea
          name="description"
          defaultValue={values.description}
          required
          rows={6}
          className={inputClass}
        />
        <FieldErrors messages={errors?.description} />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm">Link do repositório</span>
        <input
          name="repositoryUrl"
          type="url"
          defaultValue={values.repositoryUrl}
          placeholder="https://github.com/..."
          className={inputClass}
        />
        <FieldErrors messages={errors?.repositoryUrl} />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm">Link do site no ar</span>
        <input
          name="liveUrl"
          type="url"
          defaultValue={values.liveUrl}
          placeholder="https://..."
          className={inputClass}
        />
        <FieldErrors messages={errors?.liveUrl} />
      </label>

      <label className="flex items-center gap-2">
        <input
          name="isPublished"
          type="checkbox"
          defaultChecked={values.isPublished}
        />
        <span>Publicado (visível no site)</span>
      </label>

      {message && (
        <p role="alert" className="text-sm text-red-400">
          {message}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={pending}
          className="rounded bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
        >
          {pending ? "Salvando..." : submitLabel}
        </button>
        <Link
          href="/admin/projetos"
          className="rounded border border-zinc-600 px-4 py-2"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
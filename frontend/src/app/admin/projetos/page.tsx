import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { logout } from "../actions";
import { ProjectList } from "./project-list";

export const metadata: Metadata = {
  title: "Projetos | Painel",
  robots: { index: false, follow: false },
};

export default function AdminProjectsPage() {
  return (
    <main className="mx-auto max-w-4xl p-6">
      <header className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Projetos</h1>
        <div className="flex gap-3">
          <Link
            href="/admin/projetos/novo"
            className="rounded bg-blue-600 px-3 py-1 text-sm font-semibold text-white"
          >
            Novo projeto
          </Link>
          <form action={logout}>
            <button
              type="submit"
              className="rounded border border-zinc-600 px-3 py-1 text-sm"
            >
              Sair
            </button>
          </form>
        </div>
      </header>

      <Suspense fallback={<p className="text-zinc-400">Carregando projetos...</p>}>
        <ProjectList />
      </Suspense>
    </main>
  );
}
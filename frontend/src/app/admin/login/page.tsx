import type { Metadata } from "next";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Login | Painel",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <section className="w-full max-w-sm rounded-lg border border-zinc-700 p-6">
        <h1 className="mb-6 text-2xl font-bold">Painel do portfólio</h1>
        <LoginForm />
      </section>
    </main>
  );
}
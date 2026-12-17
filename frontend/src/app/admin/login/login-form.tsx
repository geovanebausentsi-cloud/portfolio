"use client";

import { useActionState } from "react";
import { login, type LoginState } from "./actions";

const initialState: LoginState = {};

export function LoginForm() {
  const [state, formAction, pending] = useActionState(login, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <label className="flex flex-col gap-1">
        <span className="text-sm">E-mail</span>
        <input
          name="email"
          type="email"
          autoComplete="username"
          required
          className="rounded border border-zinc-600 bg-zinc-900 px-3 py-2 text-zinc-100"
        />
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm">Senha</span>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="rounded border border-zinc-600 bg-zinc-900 px-3 py-2 text-zinc-100"
        />
      </label>

      {state.message && (
        <p role="alert" className="text-sm text-red-400">
          {state.message}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded bg-blue-600 px-4 py-2 font-semibold text-white disabled:opacity-50"
      >
        {pending ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}
"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { ApiError, apiFetch } from "@/lib/api";
import { setSessionCookie } from "@/lib/session";
import type { LoginResponse } from "@/lib/types";

const loginSchema = z.object({
  email: z.string().trim().min(1, { error: "Informe o e-mail." }).max(255),
  password: z.string().min(1, { error: "Informe a senha." }).max(128),
});

export interface LoginState {
  message?: string;
}

export async function login(
  _previousState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { message: "Preencha o e-mail e a senha." };
  }

  try {
    const result = await apiFetch<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: parsed.data,
    });

    await setSessionCookie(result.token, new Date(result.expiresAt));
  } catch (error) {
    if (
      error instanceof ApiError &&
      (error.status === 401 || error.status === 429)
    ) {
      return { message: error.message };
    }

    return { message: "Não foi possível entrar agora. Tente novamente." };
  }

  redirect("/admin/projetos");
}
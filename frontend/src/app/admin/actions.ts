"use server";

import { redirect } from "next/navigation";
import { apiFetch } from "@/lib/api";
import { deleteSessionCookie, getSessionToken } from "@/lib/session";

export async function logout() {
  const token = await getSessionToken();

  if (token) {
    await apiFetch("/api/auth/logout", { method: "POST", token }).catch(
      () => undefined,
    );
  }

  await deleteSessionCookie();
  redirect("/admin/login");
}
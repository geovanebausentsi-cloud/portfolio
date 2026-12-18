import type { Metadata } from "next";
import { ScreenShell } from "@/components/screen-shell";

export const metadata: Metadata = {
  title: "Contato",
};

export default function ContactPage() {
  return (
    <ScreenShell title="Contato">
      <p>Em construção.</p>
    </ScreenShell>
  );
}
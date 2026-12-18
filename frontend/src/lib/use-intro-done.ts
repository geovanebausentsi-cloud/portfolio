import { useSyncExternalStore } from "react";
import { INTRO_ATTRIBUTE, INTRO_DONE_EVENT } from "@/lib/intro";

function subscribe(onChange: () => void) {
  window.addEventListener(INTRO_DONE_EVENT, onChange);
  return () => window.removeEventListener(INTRO_DONE_EVENT, onChange);
}

function getSnapshot() {
  return document.documentElement.hasAttribute(INTRO_ATTRIBUTE);
}

function getServerSnapshot() {
  return false;
}

/** true quando a abertura já foi vista (ou fechada agora). */
export function useIntroDone() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
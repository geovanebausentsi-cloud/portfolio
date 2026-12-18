// Valores compartilhados entre o servidor (layout) e o navegador.
export const INTRO_STORAGE_KEY = "portfolio:intro-vista";
export const INTRO_ATTRIBUTE = "data-intro-vista";
export const INTRO_DONE_EVENT = "portfolio:intro-done";

// Roda antes da página aparecer: se a abertura já foi vista, marca o <html>
// e o CSS esconde a abertura sem "piscar".
export const INTRO_BOOT_SCRIPT = `try{if(localStorage.getItem("${INTRO_STORAGE_KEY}")==="1")document.documentElement.setAttribute("${INTRO_ATTRIBUTE}","")}catch(e){}`;

export function markIntroDone() {
  try {
    localStorage.setItem(INTRO_STORAGE_KEY, "1");
  } catch {
    // Navegação privada ou armazenamento bloqueado: só não lembra na próxima visita.
  }

  document.documentElement.setAttribute(INTRO_ATTRIBUTE, "");
  window.dispatchEvent(new Event(INTRO_DONE_EVENT));
}
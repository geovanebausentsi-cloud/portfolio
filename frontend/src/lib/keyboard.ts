/**
 * Tecla pressionada em minúsculas, ou "" se o evento não tiver tecla.
 * O preenchimento automático do navegador dispara "keydown" sem `key`.
 */
export function pressedKey(event: KeyboardEvent): string {
  return typeof event.key === "string" ? event.key.toLowerCase() : "";
}
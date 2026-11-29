/** Mesmo corte do Tailwind `lg`: abaixo de 1024px o app usa o layout de celular. */
export const CONSULTA_DE_CELULAR = "(max-width: 1023px)";

/** So no navegador: true quando a tela esta no layout de celular (gaveta, nao bloco fixo). */
export function ehTelaDeCelular(): boolean {
  return typeof window !== "undefined" && window.matchMedia(CONSULTA_DE_CELULAR).matches;
}

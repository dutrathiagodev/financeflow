"use client";

import { useSyncExternalStore } from "react";
import { hoje } from "@/domain/shared/dates";

function assinarDia(notificar: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  function agendar() {
    const agora = new Date();
    const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
    timer = setTimeout(() => { notificar(); agendar(); }, amanha.getTime() - agora.getTime());
  }
  agendar();
  window.addEventListener("focus", notificar);
  return () => { clearTimeout(timer); window.removeEventListener("focus", notificar); };
}

/**
 * Data de hoje ("AAAA-MM-DD") no fuso do aparelho. No servidor devolve "" (o servidor pode estar
 * em outro fuso e o Next nao deixa ler a hora durante a pre-renderizacao); no navegador troca para
 * o dia real sem erro de hidratacao.
 */
export function useToday(): string {
  return useSyncExternalStore(assinarDia, () => hoje(), () => "");
}

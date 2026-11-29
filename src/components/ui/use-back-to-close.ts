"use client";

import { useEffect, useRef } from "react";
import { ehTelaDeCelular } from "@/lib/viewport";

const MARCA = "ffGaveta";

/**
 * Faz o botao "voltar" (Android ou gesto) fechar a gaveta em vez de sair da pagina.
 * Ao abrir no celular, empilha uma entrada no historico; voltar a desempilha e fecha.
 * Se a gaveta fechar por outro caminho (Esc, X, salvar), a entrada extra e removida.
 * No computador nao faz nada.
 */
export function useBackToClose(ativo: boolean, aoFechar: () => void) {
  const fechar = useRef(aoFechar);
  useEffect(() => {
    fechar.current = aoFechar;
  });

  useEffect(() => {
    if (!ativo || !ehTelaDeCelular()) return;

    // Mantem o estado atual (o roteador do Next guarda dados nele) e so acrescenta a marca.
    window.history.pushState({ ...window.history.state, [MARCA]: true }, "");
    let fechouPeloVoltar = false;

    function aoVoltar() {
      fechouPeloVoltar = true;
      fechar.current();
    }
    window.addEventListener("popstate", aoVoltar);

    return () => {
      window.removeEventListener("popstate", aoVoltar);
      if (!fechouPeloVoltar && window.history.state?.[MARCA]) window.history.back();
    };
  }, [ativo]);
}

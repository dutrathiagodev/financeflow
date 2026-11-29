"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { carregarMercado, type EstadoDoMercado } from "@/application/market/carregar-mercado";
import type { DependenciasDoMercado } from "@/application/ports/market-repository";

/**
 * Estado do painel Mercado agora. So orquestra: mostra o que ja esta guardado, chama o caso de
 * uso e guarda o resultado. Nunca lanca (RN14): se algo falhar, o painel mostra aviso e o resto
 * do app segue normal. Le o localStorage so dentro do efeito, para a hidratacao nao divergir.
 */
export function useMarket(deps: DependenciasDoMercado) {
  const [estado, setEstado] = useState<EstadoDoMercado | null>(null);
  const [carregando, setCarregando] = useState(true);
  const emAndamento = useRef(false);
  const ativo = useRef(true);

  const carregar = useCallback(
    async (forcar: boolean) => {
      if (emAndamento.current) return;
      emAndamento.current = true;
      setCarregando(true);
      try {
        const novo = await carregarMercado(deps, forcar, (guardado) => {
          if (ativo.current) setEstado((atual) => atual ?? guardado);
        });
        if (ativo.current) setEstado(novo);
      } finally {
        emAndamento.current = false;
        if (ativo.current) setCarregando(false);
      }
    },
    [deps],
  );

  useEffect(() => {
    ativo.current = true;
    void carregar(false);
    return () => {
      ativo.current = false;
    };
  }, [deps, carregar]);

  const atualizar = useCallback(() => void carregar(true), [carregar]);

  return { estado, carregando, atualizar };
}

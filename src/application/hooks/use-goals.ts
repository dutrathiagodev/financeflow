"use client";

import { useCallback, useMemo, useState } from "react";
import {
  definirMeta,
  divisaoPorCategoria,
  progressoDasMetas,
  removerMeta,
} from "@/domain/account/goals";
import type {
  CategoriaDeInvestimento,
  ErrosDoFormularioDeMeta,
  Investimento,
  Meta,
  RascunhoMeta,
} from "@/domain/account/types";
import type { Result } from "@/domain/shared/result";

/**
 * Estado das metas (RN09) e numeros derivados dos investimentos. So orquestra: a divisao e o
 * progresso saem de funcoes puras do dominio e nunca sao guardados. A persistencia
 * (`financeflow:metas`) entra no card FF-0038.
 */
export function useGoals(investimentos: readonly Investimento[]) {
  const [metas, setMetas] = useState<Meta[]>([]);

  const divisao = useMemo(() => divisaoPorCategoria(investimentos), [investimentos]);
  const progressos = useMemo(() => progressoDasMetas(investimentos, metas), [investimentos, metas]);

  const definir = useCallback(
    (rascunho: RascunhoMeta): Result<Meta[], ErrosDoFormularioDeMeta> => {
      const resultado = definirMeta(metas, rascunho);
      if (resultado.ok) setMetas(resultado.valor);
      return resultado;
    },
    [metas],
  );

  const remover = useCallback((categoria: CategoriaDeInvestimento) => {
    setMetas((atuais) => removerMeta(atuais, categoria));
  }, []);

  return { metas, divisao, progressos, definir, remover };
}

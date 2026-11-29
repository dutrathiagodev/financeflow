"use client";

import { useCallback, useMemo, useState } from "react";
import { investidoEm, registrarInvestimento, totaisDoPortfolio } from "@/domain/account/portfolio";
import type {
  ErrosDoFormularioDeInvestimento,
  Investimento,
  RascunhoInvestimento,
} from "@/domain/account/types";
import type { Result } from "@/domain/shared/result";
import { useToday } from "./use-today";

/**
 * Estado dos aportes e resgates. So orquestra: le o estado, chama a funcao pura do dominio e
 * guarda o resultado. Lista propria, separada das movimentacoes (RN07). A persistencia no
 * localStorage entra no card FF-0038.
 */
export function useInvestments() {
  const [investimentos, setInvestimentos] = useState<Investimento[]>([]);
  const hojeLocal = useToday();

  // Totais derivados da lista inteira, nunca guardados (RN08).
  const totais = useMemo(() => totaisDoPortfolio(investimentos), [investimentos]);

  const registrar = useCallback(
    (rascunho: RascunhoInvestimento): Result<Investimento[], ErrosDoFormularioDeInvestimento> => {
      const resultado = registrarInvestimento(investimentos, rascunho);
      if (resultado.ok) setInvestimentos(resultado.valor);
      return resultado;
    },
    [investimentos],
  );

  /** Quanto ainda da para resgatar de um investimento (para a mensagem do RN08). */
  const investidoNo = useCallback((nome: string) => investidoEm(investimentos, nome), [investimentos]);

  return { investimentos, totais, hoje: hojeLocal, registrar, investidoNo };
}

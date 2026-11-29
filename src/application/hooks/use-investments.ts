"use client";

import { useCallback, useMemo } from "react";
import { investidoEm, registrarInvestimento, totaisDoPortfolio } from "@/domain/account/portfolio";
import type {
  ErrosDoFormularioDeInvestimento,
  Investimento,
  RascunhoInvestimento,
} from "@/domain/account/types";
import type { Result } from "@/domain/shared/result";
import { useAccount } from "./use-account";
import { useToday } from "./use-today";

/**
 * Estado dos aportes e resgates. So orquestra: le o estado, chama a funcao pura do dominio e
 * guarda o resultado. Lista propria, separada das movimentacoes (RN07). A persistencia no
 * localStorage entra no card FF-0038.
 */
export function useInvestments() {
  const { conta: { investimentos }, atualizar } = useAccount();
  const hojeLocal = useToday();

  // Totais derivados da lista inteira, nunca guardados (RN08).
  const totais = useMemo(() => totaisDoPortfolio(investimentos), [investimentos]);

  const registrar = useCallback(
    (rascunho: RascunhoInvestimento): Result<Investimento[], ErrosDoFormularioDeInvestimento> => {
      const resultado = registrarInvestimento(investimentos, rascunho);
      if (resultado.ok) atualizar(conta => ({ ...conta, investimentos: resultado.valor }));
      return resultado;
    },
    [investimentos, atualizar],
  );

  /** Quanto ainda da para resgatar de um investimento (para a mensagem do RN08). */
  const investidoNo = useCallback(
    (nome: string, categoria?: string, ate?: string) => investidoEm(investimentos, nome, categoria, ate),
    [investimentos],
  );

  return { investimentos, totais, hoje: hojeLocal, registrar, investidoNo };
}

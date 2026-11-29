"use client";

import type { ReactNode } from "react";
import { AccountContext } from "./use-account";
import { usePersistedState } from "./use-persisted-state";
import { TransactionsContext, useTransactionsState } from "./use-transactions";

/** Guarda as movimentacoes uma vez para o app inteiro (a persistencia entra no FF-0038). */
export function TransactionsProvider({ children }: { children: ReactNode }) {
  const { conta, atualizar, restaurar } = usePersistedState();
  if (!conta) return <p role="status" className="p-4 text-muted">Carregando suas finanças…</p>;
  return <AccountContext.Provider value={{ conta, atualizar, restaurar }}>
    <AcoesMovimentacoes>{children}</AcoesMovimentacoes>
  </AccountContext.Provider>;
}

function AcoesMovimentacoes({ children }: { children: ReactNode }) {
  const api = useTransactionsState();
  return <TransactionsContext.Provider value={api}>{children}</TransactionsContext.Provider>;
}

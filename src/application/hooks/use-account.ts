"use client";

import { createContext, useContext } from "react";
import type { Cartao, Movimentacao } from "@/domain/account/types";

export type Conta = { cartoes: Cartao[]; movimentacoes: Movimentacao[] };
export const AccountContext = createContext<{
  conta: Conta;
  restaurar: () => void;
  atualizar: (alterar: (atual: Conta) => Conta) => void;
} | null>(null);

export function useAccount() {
  const contexto = useContext(AccountContext);
  if (!contexto) throw new Error("Conta indisponível");
  return contexto;
}

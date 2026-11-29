"use client";

import { createContext, useContext } from "react";
import type { Financas } from "@/domain/account/types";

export type { Conta } from "@/domain/account/types";
export const AccountContext = createContext<{
  conta: Financas;
  restaurar: () => void;
  atualizar: (alterar: (atual: Financas) => Financas) => void;
} | null>(null);

export function useAccount() {
  const contexto = useContext(AccountContext);
  if (!contexto) throw new Error("Conta indisponível");
  return contexto;
}

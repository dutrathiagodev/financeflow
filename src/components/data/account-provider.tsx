"use client";

import type { ReactNode } from "react";
import { AccountContext } from "@/application/hooks/use-account";
import { usePersistedState } from "@/application/hooks/use-persisted-state";

export function AccountProvider({ children }: { children: ReactNode }) {
  const { conta, atualizar, restaurar } = usePersistedState();
  if (conta === null) return <p role="status" className="p-4 text-muted">Carregando suas finanças…</p>;
  return <AccountContext.Provider value={{ conta, atualizar, restaurar }}>{children}</AccountContext.Provider>;
}

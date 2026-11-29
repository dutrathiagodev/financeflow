"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { AccountContext, type Conta } from "@/application/hooks/use-account";

const chave = "financeflow:conta:v1";
const exemplo: Conta = {
  cartoes: [
    { id: "nubank", nome: "Nubank", cor: "roxo", limite: 2500, fechamentoDia: 20, vencimentoDia: 27 },
    { id: "inter", nome: "Inter", cor: "laranja", limite: 1200, fechamentoDia: 5, vencimentoDia: 12 },
  ],
  movimentacoes: [
    { id: "cinema", descricao: "Cinema", valor: 42, tipo: "despesa", categoria: "Lazer", data: "2026-11-15", pagamento: "cartao", cartaoId: "inter" },
    { id: "livros", descricao: "Livros técnicos", valor: 129.8, tipo: "despesa", categoria: "Educação", data: "2026-11-12", pagamento: "cartao", cartaoId: "nubank" },
    { id: "streaming", descricao: "Streaming", valor: 39.9, tipo: "despesa", categoria: "Lazer", data: "2026-11-08", pagamento: "cartao", cartaoId: "inter" },
  ],
};
let anterior: string | null = null;
let cache = exemplo;

function ler(): Conta {
  const texto = localStorage.getItem(chave);
  if (texto !== anterior) {
    cache = texto ? JSON.parse(texto) as Conta : exemplo;
    anterior = texto;
  }
  return cache;
}

function atualizar(alterar: (atual: Conta) => Conta) {
  localStorage.setItem(chave, JSON.stringify(alterar(ler())));
  window.dispatchEvent(new Event(chave));
}

function assinar(fn: () => void) {
  window.addEventListener(chave, fn);
  window.addEventListener("storage", fn);
  return () => {
    window.removeEventListener(chave, fn);
    window.removeEventListener("storage", fn);
  };
}

export function AccountProvider({ children }: { children: ReactNode }) {
  const conta = useSyncExternalStore(assinar, ler, () => exemplo);
  return <AccountContext.Provider value={{ conta, atualizar, restaurar: () => atualizar(() => exemplo) }}>{children}</AccountContext.Provider>;
}

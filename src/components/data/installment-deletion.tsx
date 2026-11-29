"use client";

import { useState } from "react";
import { useTransactions } from "@/application/hooks/use-transactions";
import { Sheet } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";

export function useInstallmentDeletion() {
  const { movimentacoes, excluir } = useTransactions();
  const [id, selecionar] = useState<string | null>(null);
  const alvo = movimentacoes.find(m => m.id === id);
  function solicitar(id: string) {
    const parcela = movimentacoes.find(m => m.id === id)?.parcela;
    if (parcela?.grupo) selecionar(id);
    else excluir(id);
  }
  function confirmar(grupo: boolean) {
    if (id) excluir(id, grupo);
    selecionar(null);
  }
  const confirmacao = <Sheet modal aberto={!!alvo} onFechar={() => selecionar(null)} titulo="Excluir parcela" rotuloFechar="Cancelar exclusão">
    <h2 className="mb-4 flex min-h-11 items-center font-display text-xl font-bold">Excluir parcela</h2>
    <p className="mb-4">Quais parcelas de {alvo?.descricao} você quer excluir?</p>
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => confirmar(false)}>Só esta parcela</Button>
      <Button onClick={() => confirmar(true)}>Todas do grupo</Button>
    </div>
  </Sheet>;
  return { solicitar, confirmacao };
}

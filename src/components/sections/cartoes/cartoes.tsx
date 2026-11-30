"use client";

import { useMemo, useState } from "react";
import { useInstallmentDeletion } from "@/components/data/installment-deletion";
import { useAccount } from "@/application/hooks/use-account";
import { useTransactions } from "@/application/hooks/use-transactions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { CreditCard } from "@/components/ui/credit-card";
import { Select } from "@/components/ui/field";
import { Notice } from "@/components/ui/notice";
import { TransactionItem } from "@/components/sections/lancamentos/transaction-item";
import { faturaAberta, removerCartao } from "@/domain/account/cards";
import type { Cartao } from "@/domain/account/types";
import { formatarData, formatarReais } from "@/lib/format";
import { CardDialog } from "./card-dialog";

export function Cartoes() {
  const { solicitar, confirmacao } = useInstallmentDeletion();
  const { conta, atualizar } = useAccount();
  const { hoje, exclusaoPendente, desfazerExclusao, confirmarExclusao } = useTransactions();
  const [filtro, setFiltro] = useState("todos");
  const [confirmarCartao, setConfirmarCartao] = useState<string | null>(null);
  const faturas = useMemo(() => new Map(conta.cartoes.map(c => [c.id, hoje ? faturaAberta(c, conta.movimentacoes, hoje) : null])), [conta.cartoes, conta.movimentacoes, hoje]);
  const compras = conta.movimentacoes.filter(m => m.tipo === "despesa" && m.pagamento === "cartao");
  const selecionado = conta.cartoes.some(c => c.id === filtro) || filtro === "sem" ? filtro : "todos";
  const visiveis = compras.filter(m => selecionado === "todos" || (m.cartaoId ?? "sem") === selecionado);

  function remover(c: Cartao) {
    atualizar(atual => removerCartao(atual, c.id));
    setConfirmarCartao(null);
    if (filtro === c.id) setFiltro("todos");
  }

  return <div className="mx-auto grid max-w-[1360px] gap-4 px-4 py-5 lg:px-8">
    <h1 className="font-display text-2xl font-bold lg:hidden">Cartões</h1>
    <div className="flex flex-col items-start gap-3 lg:flex-row lg:items-center lg:justify-between">
      <p className="text-muted">Compras no cartão entram na fatura aberta de cada cartão. Parcelas futuras aparecem como “agendada”.</p>
      <CardDialog onSalvar={c => atualizar(atual => ({ ...atual, cartoes: [...atual.cartoes, c] }))} />
    </div>
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      {conta.cartoes.map(c => {
        const ciclo = faturas.get(c.id);
        return <CreditCard key={c.id} nome={c.nome} cor={c.cor}
          detalhe={ciclo ? `fatura aberta · vence ${formatarData(ciclo.vence).slice(0,5)}` : "fatura aberta"}
          fatura={ciclo ? formatarReais(ciclo.fatura) : "—"} usoDoLimite={ciclo?.uso ?? 0}
          rotuloDoLimite={`Limite usado de ${c.nome}`} limiteTexto={`${ciclo?.uso ?? 0}% do limite`}
          disponivel={<>Disponível <b className="text-white">{ciclo ? formatarReais(ciclo.disponivel) : "—"}</b></>}>
          <div className="flex items-center justify-between gap-2">
            <div className="grid gap-0.5 text-[0.875rem] text-creme/70">
              <span>Limite {formatarReais(c.limite)}</span><span>Fecha dia {c.fechamentoDia} · vence dia {c.vencimentoDia}</span>
            </div>
            {confirmarCartao === c.id ? null : (
              <button type="button" title="Remover cartão" aria-label={`Remover cartão ${c.nome}`} onClick={() => setConfirmarCartao(c.id)}
                className="grid size-11 flex-none cursor-pointer place-items-center rounded-full text-creme/55 hover:bg-white/10 hover:text-coral">
                <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M10 11v6" /><path d="M14 11v6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" /><path d="M3 6h18" /><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            )}
          </div>
          {confirmarCartao === c.id ? (
            <div role="group" aria-label={`Confirmar remoção de ${c.nome}`} className="grid gap-2">
              <p className="text-sm">Remover {c.nome}? As compras e parcelas ficarão no histórico como “Sem cartão”.</p>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" className="border-creme/50 bg-transparent text-creme" onClick={() => setConfirmarCartao(null)}>Cancelar</Button>
                <Button size="sm" className="border-creme bg-creme text-cartao-corpo" onClick={() => remover(c)}>Confirmar remoção</Button>
              </div>
            </div>
          ) : null}
        </CreditCard>;
      })}
    </div>
    {conta.cartoes.length === 0 && <p className="text-muted">Cadastre seu primeiro cartão para acompanhar a fatura.</p>}
    <Card title="Compras no cartão" action={<Select aria-label="Filtrar compras por cartão" value={selecionado} onChange={e => setFiltro(e.target.value)}>
      <option value="todos">Todos os cartões</option>
      {conta.cartoes.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
      {compras.some(m => !m.cartaoId) && <option value="sem">Sem cartão</option>}
    </Select>}>
      {visiveis.length ? <>
        <div aria-hidden="true" className="hidden grid-cols-[minmax(0,2.3fr)_minmax(0,1fr)_88px_minmax(0,1fr)_minmax(0,1.1fr)_44px] gap-x-4 border-b-2 border-tinta px-1 pb-2 text-[0.875rem] font-semibold text-muted lg:grid">
          <span>Descrição</span><span>Categoria</span><span>Data</span><span>Cartão</span><span className="text-right">Valor</span>
        </div>
        <ul>{visiveis.map(m => <TransactionItem key={m.id} movimentacao={m}
          nomeCartao={conta.cartoes.find(c => c.id === m.cartaoId)?.nome ?? "Sem cartão"} hoje={hoje} onExcluir={solicitar} />)}</ul>
      </> : <p className="py-6 text-center text-muted">Nenhuma compra neste filtro. Registre uma despesa em Lançamentos e escolha o cartão.</p>}
    </Card>
    {confirmacao}
    {exclusaoPendente && <Notice key={exclusaoPendente} mensagem="Compra excluída." acaoTexto="Desfazer" onAcao={desfazerExclusao} onFechar={confirmarExclusao} />}
  </div>;
}

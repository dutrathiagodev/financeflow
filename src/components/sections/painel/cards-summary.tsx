import { useMemo } from "react";
import { faturaAberta } from "@/domain/account/cards";
import type { Cartao, Movimentacao } from "@/domain/account/types";
import { formatarReais, formatarData } from "@/lib/format";
import { CreditCard } from "@/components/ui/credit-card";
import Link from "next/link";
import { Card } from "@/components/ui/card";
import { cartoes as textos } from "@/content/painel";

export function CardsSummary({ cartoes = [], movimentacoes = [], hoje = "" }: {
  cartoes?: Cartao[]; movimentacoes?: Movimentacao[]; hoje?: string;
}) {
  const faturas = useMemo(() => hoje ? cartoes.map(c => ({ cartao: c, ...faturaAberta(c, movimentacoes, hoje) })) : [],
    [cartoes, movimentacoes, hoje]);
  return (
    <Card
      title={textos.titulo}
      action={
        <Link
          href="/cartoes"
          className="inline-flex min-h-11 items-center rounded-base px-2 font-semibold underline underline-offset-2 hover:bg-hover"
        >
          {textos.gerenciar}
        </Link>
      }
    >
      {cartoes.length ? <div className="grid gap-3">
        {faturas.map(({ cartao, fatura, disponivel, uso, vence }) => <CreditCard key={cartao.id} compacto
          cor={cartao.cor} nome={cartao.nome} detalhe={`Fatura aberta · vence ${formatarData(vence).slice(0, 5)}`}
          fatura={formatarReais(fatura)} usoDoLimite={uso} rotuloDoLimite={`Limite usado de ${cartao.nome}`}
          limiteTexto={`${uso}% do limite`} disponivel={`Disponível ${formatarReais(disponivel)}`} />)}
      </div> : <>
      <p className="font-display font-bold tracking-[-0.01em]">{textos.vazio.titulo}</p>
      <p className="mt-1 text-muted">{textos.vazio.dica}</p>
      </>}
    </Card>
  );
}

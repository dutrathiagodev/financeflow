import { Tag } from "@/components/ui/tag";
import { lista } from "@/content/investimentos";
import type { Investimento } from "@/domain/account/types";
import { formatarComSinal, formatarData } from "@/lib/format";
import { cn } from "@/lib/utils";

type InvestmentItemProps = {
  investimento: Investimento;
};

// Aporte e resgate nao dependem so da cor: sinal (+ / −), nome da operacao e bolinha as diferenciam.
const operacoes = {
  aporte: { marcador: "bg-receita", valor: "text-receita", nome: lista.aporte },
  resgate: { marcador: "bg-invest", valor: "text-invest", nome: lista.resgate },
} as const;

/**
 * Uma linha da lista de aportes e resgates (RF12, RF13). No computador: investimento, categoria,
 * data e valor em colunas. No celular: nome e valor em cima, detalhes numa linha de apoio.
 */
export function InvestmentItem({ investimento: i }: InvestmentItemProps) {
  const operacao = operacoes[i.operacao];
  const rende = i.idx ? lista.indice[i.idx](i.pct) : null;

  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 border-b border-regua px-1 py-1.5 text-[0.93rem] hover:bg-hover lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_88px_minmax(0,1.1fr)] lg:gap-x-4">
      <div className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className={cn("size-2.5 flex-none rounded-full", operacao.marcador)} />
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
          <strong className="min-w-0 break-words font-semibold">{i.nome}</strong>
          <Tag>{operacao.nome}</Tag>
          {rende ? <Tag>{rende}</Tag> : null}
        </div>
      </div>

      <span className="hidden text-muted lg:block">{i.categoria}</span>
      <span className="numero hidden text-muted lg:block">{formatarData(i.data)}</span>

      <span className={cn("numero text-right font-bold whitespace-nowrap", operacao.valor)}>
        <span className="sr-only">{operacao.nome}: </span>
        {formatarComSinal(i.valor, i.operacao)}
      </span>

      {/* Celular: os detalhes que somem das colunas descem para uma linha de apoio. */}
      <p className="col-span-2 -mt-1.5 pb-1.5 pl-5 text-[0.875rem] text-muted lg:hidden">
        {i.categoria} · {formatarData(i.data)}
      </p>
    </li>
  );
}

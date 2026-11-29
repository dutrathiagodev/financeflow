import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { rendimento as textos } from "@/content/rendimento";
import type { RendimentoEstimado, TotaisDoRendimento } from "@/domain/market/yield";
import { formatarReais } from "@/lib/format";
import { cn } from "@/lib/utils";
import { COLUNAS_DO_RENDIMENTO, textoDoRendimento, YieldRow } from "./yield-row";

type YieldPanelProps = {
  itens: readonly RendimentoEstimado[];
  totais: TotaisDoRendimento;
};

/**
 * Quadro "Como estao seus investimentos" (RF23). Tudo aqui e estimativa (RN13): a etiqueta fica
 * no titulo e o aviso sobre as limitacoes do calculo fica sempre visivel embaixo.
 */
export function YieldPanel({ itens, totais }: YieldPanelProps) {
  const semTaxa = itens.some((r) => r.semTaxa);

  return (
    <Card
      title={textos.titulo}
      action={textos.estimativa}
      aria-label={textos.rotulo}
      className="min-w-0"
    >
      {itens.length === 0 ? (
        <EmptyState titulo={textos.vazio.titulo} dica={textos.vazio.dica} />
      ) : (
        <>
          <div
            aria-hidden="true"
            className={cn(
              "hidden gap-x-4 border-b-2 border-tinta px-1 pb-2 text-[0.875rem] font-semibold text-muted lg:grid",
              COLUNAS_DO_RENDIMENTO,
            )}
          >
            <span>{textos.colunas.investimento}</span>
            <span className="text-right">{textos.colunas.investido}</span>
            <span className="text-right">{textos.colunas.estimado}</span>
            <span className="text-right">{textos.colunas.rendimento}</span>
          </div>
          <ul>
            {itens.map((r) => (
              <YieldRow key={r.nome.trim().toLowerCase()} rendimento={r} />
            ))}
          </ul>
          <div
            className={cn(
              "grid items-center gap-x-4 px-1 pt-3 text-[0.95rem] font-bold",
              COLUNAS_DO_RENDIMENTO,
            )}
          >
            <span>{textos.total}</span>
            <span className="numero hidden text-right lg:block">{formatarReais(totais.investido)}</span>
            <span className="numero text-right">
              {totais.estimado === null ? textos.semValor : formatarReais(totais.estimado)}
            </span>
            <span className="numero hidden text-right lg:block">
              {totais.rendimento === null ? textos.semValor : textoDoRendimento(totais.rendimento)}
            </span>
          </div>
        </>
      )}
      <p className="mt-4 text-[0.875rem] text-muted">
        {textos.aviso}
        {semTaxa ? ` ${textos.avisoSemTaxa}` : ""}
      </p>
    </Card>
  );
}

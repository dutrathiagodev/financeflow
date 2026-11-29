import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { lista as textos } from "@/content/investimentos";
import type { Investimento } from "@/domain/account/types";
import { InvestmentItem } from "./investment-item";

type InvestmentListProps = {
  /** Da mais recente para a mais antiga. */
  investimentos: readonly Investimento[];
};

/** Lista de aportes e resgates, separada das movimentacoes (RN07). */
export function InvestmentList({ investimentos }: InvestmentListProps) {
  return (
    <Card title={textos.titulo} aria-label={textos.rotulo} className="min-w-0">
      {investimentos.length === 0 ? (
        <EmptyState titulo={textos.vazio.titulo} dica={textos.vazio.dica} />
      ) : (
        <>
          {/* Cabecalho so no computador; cada linha ja se explica sozinha para o leitor de tela. */}
          <div
            aria-hidden="true"
            className="hidden grid-cols-[minmax(0,2.2fr)_minmax(0,1.3fr)_88px_minmax(0,1.1fr)] gap-x-4 border-b-2 border-tinta px-1 pb-2 text-[0.875rem] font-semibold text-muted lg:grid"
          >
            <span>{textos.colunas.investimento}</span>
            <span>{textos.colunas.categoria}</span>
            <span>{textos.colunas.data}</span>
            <span className="text-right">{textos.colunas.valor}</span>
          </div>
          <ul>
            {investimentos.map((i) => (
              <InvestmentItem key={i.id} investimento={i} />
            ))}
          </ul>
        </>
      )}
    </Card>
  );
}

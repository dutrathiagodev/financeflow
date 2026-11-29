import { Stat, StatStrip } from "@/components/ui/stat";
import { resumo as textos } from "@/content/investimentos";
import type { TotaisDoPortfolio } from "@/domain/account/portfolio";
import { formatarReais } from "@/lib/format";

type InvestmentSummaryProps = {
  /** Totais da lista inteira (RN08). Nao entram no saldo de Lancamentos (RN07). */
  totais: TotaisDoPortfolio;
};

/** Total investido, aportes e resgates no topo de Investimentos. Recebe os numeros prontos. */
export function InvestmentSummary({ totais }: InvestmentSummaryProps) {
  return (
    <StatStrip aria-label={textos.rotulo}>
      <Stat
        destaque
        label={textos.investido}
        value={formatarReais(totais.investido)}
        support={textos.apoio}
      />
      <Stat label={textos.aportes} value={formatarReais(totais.aportes)} tone="invest" />
      <Stat label={textos.resgates} value={formatarReais(totais.resgates)} />
    </StatStrip>
  );
}

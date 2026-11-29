"use client";

import { useMemo, useState } from "react";
import { useInvestidoPorMes } from "@/application/hooks/use-chart";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { graficos } from "@/content/graficos";
import type { Investimento } from "@/domain/account/types";
import { temDados, type Janela } from "@/domain/market/chart";
import { formatarComSinal, formatarEscala, formatarReais } from "@/lib/format";
import { cn } from "@/lib/utils";
import { rotularMeses } from "./chart-months";
import { LineChart } from "./line-chart";
import { PeriodTabs } from "./period-tabs";

const textos = graficos.investido;

type InvestedChartProps = {
  investimentos: readonly Investimento[];
  /** Hoje ("AAAA-MM-DD"); vazio ate o navegador dizer a data. */
  hoje: string;
};

/** Grafico 2 (RF21): como o total investido (RN08) evoluiu mes a mes, e quanto mudou no periodo. */
export function InvestedChart({ investimentos, hoje }: InvestedChartProps) {
  const [janela, setJanela] = useState<Janela>(6);
  const { pontos, variacao } = useInvestidoPorMes(investimentos, hoje, janela);

  const meses = useMemo(() => rotularMeses(pontos), [pontos]);
  const series = useMemo(
    () => [{ nome: textos.legenda.investido, cor: "invest" as const, valores: pontos.map((p) => p.investido) }],
    [pontos],
  );

  return (
    <Card title={textos.titulo} action={<PeriodTabs valor={janela} onChange={setJanela} />} className="min-w-0">
      {temDados(series[0].valores) ? (
        <>
          <div className="mb-1.5 flex items-baseline justify-between gap-4">
            <span className="text-muted">{textos.variacao(janela)}</span>
            {/* O sinal (+/−) diz o sentido; a cor so reforca. */}
            <b className={cn("font-display tabular-nums", variacao < 0 ? "text-despesa" : "text-receita")}>
              {variacao === 0
                ? formatarReais(0)
                : formatarComSinal(variacao, variacao > 0 ? "aporte" : "resgate")}
            </b>
          </div>
          <LineChart
            meses={meses}
            series={series}
            rotulo={textos.rotulo}
            legendaDaTabela={textos.legendaDaTabela}
            colunaDoMes={graficos.tabela.mes}
            dicaDeTeclado={graficos.dicaDeTeclado}
            formatarValor={formatarReais}
            formatarEscala={formatarEscala}
          />
        </>
      ) : (
        <EmptyState titulo={textos.vazio.titulo} dica={textos.vazio.dica} />
      )}
    </Card>
  );
}

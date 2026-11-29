"use client";

import { useMemo, useState } from "react";
import { useReceitasEDespesas } from "@/application/hooks/use-chart";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Statement, StatementLine } from "@/components/ui/statement";
import { graficos } from "@/content/graficos";
import type { Movimentacao } from "@/domain/account/types";
import { temDados, type Janela } from "@/domain/market/chart";
import { formatarComSinal, formatarEscala, formatarReais } from "@/lib/format";
import { rotularMeses } from "./chart-months";
import { LineChart } from "./line-chart";
import { PeriodTabs } from "./period-tabs";

const textos = graficos.receitasEDespesas;

type IncomeExpenseChartProps = {
  movimentacoes: readonly Movimentacao[];
  /** Hoje ("AAAA-MM-DD"); vazio ate o navegador dizer a data. */
  hoje: string;
};

/** Grafico 1 (RF21): receitas e despesas mes a mes, com o resumo do periodo escolhido. */
export function IncomeExpenseChart({ movimentacoes, hoje }: IncomeExpenseChartProps) {
  const [janela, setJanela] = useState<Janela>(6);
  const { pontos, totais } = useReceitasEDespesas(movimentacoes, hoje, janela);

  const meses = useMemo(() => rotularMeses(pontos), [pontos]);
  const series = useMemo(
    () => [
      { nome: textos.legenda.receitas, cor: "receita" as const, valores: pontos.map((p) => p.receitas) },
      { nome: textos.legenda.despesas, cor: "despesa" as const, valores: pontos.map((p) => p.despesas), tracejada: true },
    ],
    [pontos],
  );
  const mostrar = temDados([...series[0].valores, ...series[1].valores]);

  return (
    <Card title={textos.titulo} action={<PeriodTabs valor={janela} onChange={setJanela} />} className="min-w-0">
      {mostrar ? (
        <>
          <LineChart
            meses={meses}
            series={series}
            rotulo={textos.rotulo}
            legendaDaTabela={textos.legendaDaTabela}
            colunaDoMes={graficos.tabela.mes}
            dicaDeTeclado={graficos.dicaDeTeclado}
            formatarValor={formatarReais}
            formatarEscala={formatarEscala}
            legenda
          />
          <Statement className="mt-3.5">
            <StatementLine
              label={textos.resumo.receitas(janela)}
              value={formatarComSinal(totais.receitas, "receita")}
              tone="receita"
            />
            <StatementLine
              label={textos.resumo.despesas(janela)}
              value={formatarComSinal(totais.despesas, "despesa")}
              tone="despesa"
            />
            <StatementLine
              kind="total"
              label={textos.resumo.sobra}
              value={totais.sobra < 0 ? `− ${formatarReais(Math.abs(totais.sobra))}` : formatarReais(totais.sobra)}
              tone={totais.sobra < 0 ? "despesa" : "neutro"}
            />
          </Statement>
        </>
      ) : (
        <EmptyState titulo={textos.vazio.titulo} dica={textos.vazio.dica} />
      )}
    </Card>
  );
}

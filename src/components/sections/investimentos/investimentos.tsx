"use client";

import { useCallback, useState } from "react";
import { useGoals } from "@/application/hooks/use-goals";
import { useInvestments } from "@/application/hooks/use-investments";
import { useToday } from "@/application/hooks/use-today";
import { MarketData } from "@/components/data/market-data";
import { InvestedChart } from "@/components/sections/graficos/invested-chart";
import { FloatingButton } from "@/components/ui/floating-button";
import { Notice } from "@/components/ui/notice";
import { Sheet } from "@/components/ui/sheet";
import { formulario, meta } from "@/content/investimentos";
import { nomesDosInvestimentos } from "@/domain/account/portfolio";
import { InvestmentBreakdown } from "./investment-breakdown";
import { InvestmentForm } from "./investment-form";
import { InvestmentList } from "./investment-list";
import { InvestmentSummary } from "./investment-summary";

/** Tela Investimentos: totais, formulario de aporte/resgate e a lista (RF12, RF13). */
export function Investimentos() {
  const { investimentos, totais, registrar, investidoNo } = useInvestments();
  const { divisao, progressos, definir, remover } = useGoals(investimentos);
  const hoje = useToday();
  // Celular: o formulario abre em gaveta pelo botao "+ Novo". Computador: fica sempre na tela.
  const [gavetaAberta, setGavetaAberta] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const fecharGaveta = useCallback(() => setGavetaAberta(false), []);
  const fecharAviso = useCallback(() => setAviso(null), []);

  return (
    <div className="mx-auto max-w-[1360px] px-4 pb-36 pt-6 lg:px-8 lg:pb-14">
      <MarketData investimentos={investimentos} />
      <div className="mt-4">
        <InvestmentSummary totais={totais} />
      </div>
      <div className="mt-4">
        <InvestedChart investimentos={investimentos} hoje={hoje} />
      </div>
      <div className="mt-4 lg:grid lg:grid-cols-[330px_minmax(0,1fr)] lg:items-start lg:gap-4">
        <Sheet
          aberto={gavetaAberta}
          onFechar={fecharGaveta}
          titulo={formulario.titulo}
          rotuloFechar={formulario.fechar}
          className="lg:sticky lg:top-[calc(var(--spacing-header)+1rem)]"
        >
          <InvestmentForm
            nomes={nomesDosInvestimentos(investimentos)}
            investidoNo={investidoNo}
            onRegistrar={(rascunho) => {
              const resultado = registrar(rascunho);
              if (!resultado.ok) return resultado.erro;
              setGavetaAberta(false);
              setAviso(formulario.sucesso[rascunho.operacao]);
              return null;
            }}
          />
        </Sheet>
        <div className="mt-4 grid min-w-0 gap-4 lg:mt-0">
          <InvestmentBreakdown
            divisao={divisao}
            progressos={progressos}
            onDefinirMeta={(rascunho) => {
              const resultado = definir(rascunho);
              if (!resultado.ok) return resultado.erro;
              setAviso(meta.sucesso.definida);
              return null;
            }}
            onRemoverMeta={(categoria) => {
              remover(categoria);
              setAviso(meta.sucesso.removida);
            }}
          />
          <InvestmentList investimentos={investimentos} />
        </div>
      </div>
      <FloatingButton onClick={() => setGavetaAberta(true)}>
        <svg aria-hidden="true" viewBox="0 0 24 24" className="size-[18px] fill-none stroke-current" strokeWidth="1.9">
          <path d="M5 12h14" />
          <path d="M12 5v14" />
        </svg>
        {formulario.abrirNoCelular}
      </FloatingButton>
      {aviso ? <Notice mensagem={aviso} onFechar={fecharAviso} /> : null}
    </div>
  );
}

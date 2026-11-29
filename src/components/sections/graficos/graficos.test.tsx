import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Investimento, Movimentacao } from "@/domain/account/types";
import { IncomeExpenseChart } from "./income-expense-chart";
import { InvestedChart } from "./invested-chart";
import { LineChart } from "./line-chart";
import { PeriodTabs } from "./period-tabs";

const html = (el: React.ReactElement) => renderToStaticMarkup(el).replaceAll("\u00a0", " ");

const mov = (tipo: "receita" | "despesa", valor: number, data: string): Movimentacao => ({
  id: `${tipo}-${data}-${valor}`,
  descricao: "x",
  valor,
  tipo,
  categoria: "Outros",
  data,
});

const inv = (valor: number, data: string, operacao: "aporte" | "resgate" = "aporte"): Investimento => ({
  id: `${operacao}-${data}`,
  nome: "CDB",
  categoria: "Renda fixa",
  operacao,
  valor,
  data,
  idx: null,
  pct: 100,
});

const meses = [
  { chave: "2026-09", curto: "Set", completo: "Setembro de 2026" },
  { chave: "2026-10", curto: "Out", completo: "Outubro de 2026" },
  { chave: "2026-11", curto: "Nov", completo: "Novembro de 2026" },
];

const propsBase = {
  meses,
  rotulo: "Gráfico de teste",
  legendaDaTabela: "Valores por mês",
  colunaDoMes: "Mês",
  dicaDeTeclado: "Use as setas.",
  formatarValor: (v: number) => `R$ ${v}`,
  formatarEscala: (v: number) => String(v),
};

describe("LineChart", () => {
  const out = html(
    <LineChart
      {...propsBase}
      legenda
      series={[
        { nome: "Receitas", cor: "receita", valores: [100, 200, 300] },
        { nome: "Despesas", cor: "despesa", valores: [50, 80, 60], tracejada: true },
      ]}
    />,
  );

  it("o desenho fica escondido de leitores de tela e a tabela traz os mesmos dados", () => {
    expect(out).toMatch(/<svg aria-hidden="true"/);
    expect(out).toContain('<table class="sr-only">');
    expect(out).toContain("<caption>Valores por mês</caption>");
    for (const mes of meses) expect(out).toContain(`<th scope="row">${mes.completo}</th>`);
    for (const v of [100, 200, 300, 50, 80, 60]) expect(out).toContain(`<td>R$ ${v}</td>`);
  });

  it("funciona por teclado: foco no grafico, nome com a instrucao e regiao que anuncia", () => {
    expect(out).toContain('tabindex="0"');
    expect(out).toContain('role="group"');
    expect(out).toContain('aria-label="Gráfico de teste. Use as setas."');
    expect(out).toContain('aria-live="polite"');
  });

  it("desenha linha, area em degrade, divisorias pontilhadas e circulo no ultimo ponto", () => {
    expect(out.match(/<linearGradient/g)).toHaveLength(2);
    expect(out).toContain('stroke-dasharray="3 4"');
    expect(out.match(/<circle/g)).toHaveLength(2);
    expect(out.match(/fill="url\(#/g)).toHaveLength(2);
  });

  it("cor nos dados vem de token e a despesa tambem se distingue pelo tracejado", () => {
    expect(out).toContain("var(--color-receita)");
    expect(out).toContain("var(--color-despesa)");
    expect(out).not.toMatch(/#[0-9a-fA-F]{6}/);
    expect(out).toContain('stroke-dasharray="7 5"');
    expect(out).toContain("Receitas");
    expect(out).toContain("Despesas");
  });

  it("comeca sem dica aberta", () => {
    expect(out).not.toContain("pointer-events-none");
  });

  it("rotula o ultimo mes em destaque", () => {
    expect(out).toMatch(/fill-tinta[^>]*>Nov</);
  });

  it("mostra o rotulo de todos os meses numa janela curta", () => {
    for (const m of ["Set", "Out", "Nov"]) expect(out).toContain(`>${m}</text>`);
  });

  it("sem legenda nao desenha a lista de nomes", () => {
    const sem = html(<LineChart {...propsBase} series={[{ nome: "Investido", cor: "invest", valores: [1, 2, 3] }]} />);
    expect(sem).not.toContain("<ul");
  });

  it("um mes so nao quebra e nao tem area", () => {
    const um = html(
      <LineChart {...propsBase} meses={[meses[0]]} series={[{ nome: "Investido", cor: "invest", valores: [5] }]} />,
    );
    expect(um).toContain("<table");
    expect(um.match(/<path/g)).toHaveLength(1);
  });
});

describe("PeriodTabs", () => {
  it("3, 6 e 12 meses em botoes com aria-pressed e nome acessivel", () => {
    const out = html(<PeriodTabs valor={6} onChange={() => {}} />);
    expect(out).toContain('aria-label="Período"');
    expect(out).toContain('aria-label="3 meses"');
    expect(out).toContain('aria-label="6 meses"');
    expect(out).toContain('aria-label="12 meses"');
    expect(out.match(/aria-pressed="true"/g)).toHaveLength(1);
    expect(out.match(/aria-pressed="false"/g)).toHaveLength(2);
  });

  it("alvo de toque de 44px e texto curto no celular", () => {
    const out = html(<PeriodTabs valor={3} onChange={() => {}} />);
    expect(out).toContain("min-h-11");
    expect(out).toContain(">6m<");
  });
});

describe("IncomeExpenseChart", () => {
  const hoje = "2026-11-28";

  it("sem movimentacao mostra o estado vazio, nao um grafico zerado", () => {
    const out = html(<IncomeExpenseChart movimentacoes={[]} hoje={hoje} />);
    expect(out).toContain("Ainda não há o que mostrar.");
    expect(out).not.toContain("<svg aria-hidden=\"true\" width");
  });

  it("antes de saber a data (servidor) tambem fica no estado vazio", () => {
    const out = html(<IncomeExpenseChart movimentacoes={[mov("receita", 10, "2026-11-01")]} hoje="" />);
    expect(out).toContain("Ainda não há o que mostrar.");
  });

  it("com dados mostra o grafico e o resumo do periodo com sinais", () => {
    const out = html(
      <IncomeExpenseChart
        movimentacoes={[mov("receita", 3000, "2026-10-05"), mov("despesa", 1200, "2026-11-02")]}
        hoje={hoje}
      />,
    );
    expect(out).toContain("Receitas e despesas");
    expect(out).toContain("Receitas nos 6 meses");
    expect(out).toContain("+ R$ 3.000,00");
    expect(out).toContain("− R$ 1.200,00");
    expect(out).toContain("Sobra no período");
    expect(out).toContain("R$ 1.800,00");
  });

  it("sobra negativa leva o sinal de menos", () => {
    const out = html(<IncomeExpenseChart movimentacoes={[mov("despesa", 50, "2026-11-02")]} hoje={hoje} />);
    expect(out).toContain("− R$ 50,00");
  });

  it("a tabela escondida lista os 6 meses da janela padrao", () => {
    const out = html(<IncomeExpenseChart movimentacoes={[mov("receita", 1, "2026-11-02")]} hoje={hoje} />);
    expect(out).toContain("Junho de 2026");
    expect(out).toContain("Novembro de 2026");
    expect(out).not.toContain("Maio de 2026");
  });
});

describe("InvestedChart", () => {
  const hoje = "2026-11-28";

  it("sem aporte mostra o estado vazio", () => {
    expect(html(<InvestedChart investimentos={[]} hoje={hoje} />)).toContain("Registre um aporte");
  });

  it("mostra a variacao do periodo com sinal e o total acumulado na tabela", () => {
    const out = html(
      <InvestedChart investimentos={[inv(1000, "2026-09-10"), inv(400, "2026-11-10", "resgate")]} hoje={hoje} />,
    );
    expect(out).toContain("Evolução do que você investiu");
    expect(out).toContain("Variação nos últimos 6 meses");
    expect(out).toContain("+ R$ 600,00");
    expect(out).toContain("<td>R$ 600,00</td>");
  });

  it("variacao negativa leva o sinal de menos", () => {
    const out = html(
      <InvestedChart investimentos={[inv(1000, "2026-01-10"), inv(400, "2026-11-10", "resgate")]} hoje={hoje} />,
    );
    expect(out).toContain("− R$ 400,00");
  });
});

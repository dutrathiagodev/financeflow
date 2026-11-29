import { describe, expect, it } from "vitest";
import type { Investimento, Movimentacao } from "../account/types";
import {
  investidoPorMes,
  janelaDeMeses,
  JANELAS,
  receitasEDespesasPorMes,
  temDados,
  totaisDoPeriodo,
  variacaoDoInvestido,
} from "./chart";

const mov = (tipo: "receita" | "despesa", valor: number, data: string, extra: Partial<Movimentacao> = {}): Movimentacao => ({
  id: `${tipo}-${valor}-${data}`,
  descricao: "x",
  valor,
  tipo,
  categoria: "Outros",
  data,
  ...extra,
});

const inv = (operacao: "aporte" | "resgate", valor: number, data: string): Investimento => ({
  id: `${operacao}-${valor}-${data}`,
  nome: "CDB",
  categoria: "Renda fixa",
  operacao,
  valor,
  data,
  idx: null,
  pct: 100,
});

describe("janelaDeMeses", () => {
  it.each(JANELAS)("devolve %i meses terminando no mes de hoje", (n) => {
    const meses = janelaDeMeses("2026-11-28", n);
    expect(meses).toHaveLength(n);
    expect(meses[n - 1].chave).toBe("2026-11");
  });

  it("3 meses: set, out, nov", () => {
    expect(janelaDeMeses("2026-11-28", 3).map((m) => m.chave)).toEqual(["2026-09", "2026-10", "2026-11"]);
  });

  it("atravessa a virada do ano", () => {
    expect(janelaDeMeses("2026-02-10", 4).map((m) => m.chave)).toEqual([
      "2025-11",
      "2025-12",
      "2026-01",
      "2026-02",
    ]);
  });

  it("12 meses em janeiro vai de fevereiro do ano anterior ate janeiro", () => {
    const meses = janelaDeMeses("2026-01-01", 12);
    expect(meses[0].chave).toBe("2025-02");
    expect(meses[11].chave).toBe("2026-01");
  });

  it("guarda ano e mes como numeros", () => {
    expect(janelaDeMeses("2026-11-28", 1)[0]).toEqual({ ano: 2026, mes: 11, chave: "2026-11" });
  });

  it("sem data de hoje (servidor) ou quantidade invalida: lista vazia", () => {
    expect(janelaDeMeses("", 6)).toEqual([]);
    expect(janelaDeMeses("2026-11-28", 0)).toEqual([]);
  });
});

describe("receitasEDespesasPorMes", () => {
  const hoje = "2026-11-28";
  const meses = janelaDeMeses(hoje, 3);

  it("soma receitas e despesas de cada mes", () => {
    const lista = [
      mov("receita", 3000, "2026-09-05"),
      mov("despesa", 500.5, "2026-09-10"),
      mov("despesa", 100.25, "2026-09-11"),
      mov("receita", 1000, "2026-11-01"),
    ];
    expect(receitasEDespesasPorMes(lista, meses, hoje).map((p) => [p.receitas, p.despesas])).toEqual([
      [3000, 600.75],
      [0, 0],
      [1000, 0],
    ]);
  });

  it("ignora o que esta fora da janela", () => {
    const lista = [mov("receita", 999, "2026-08-31"), mov("receita", 10, "2026-09-01")];
    expect(receitasEDespesasPorMes(lista, meses, hoje)[0].receitas).toBe(10);
  });

  it("parcela com data futura nao conta ate a data chegar (RN12)", () => {
    const parcela = mov("despesa", 100, "2026-12-05", { parcela: { atual: 2, total: 3 } });
    const hojeParcela = mov("despesa", 100, "2026-11-20", { parcela: { atual: 1, total: 3 } });
    const pontos = receitasEDespesasPorMes([parcela, hojeParcela], janelaDeMeses("2026-12-10", 2), "2026-12-10");
    expect(pontos.map((p) => p.despesas)).toEqual([100, 100]);
    const aindaNao = receitasEDespesasPorMes([parcela], janelaDeMeses("2026-12-04", 1), "2026-12-04");
    expect(aindaNao[0].despesas).toBe(0);
    const nodia = receitasEDespesasPorMes([parcela], janelaDeMeses("2026-12-05", 1), "2026-12-05");
    expect(nodia[0].despesas).toBe(100);
  });

  it("nao tem investimento no meio: so recebe movimentacoes (RN07)", () => {
    expect(receitasEDespesasPorMes([], meses, hoje).every((p) => p.receitas === 0 && p.despesas === 0)).toBe(true);
  });

  it("soma sem erro de centavos", () => {
    const lista = [mov("despesa", 0.1, "2026-11-01"), mov("despesa", 0.2, "2026-11-02")];
    expect(receitasEDespesasPorMes(lista, meses, hoje)[2].despesas).toBe(0.3);
  });

  it("nao altera a lista recebida", () => {
    const lista = [mov("receita", 1, "2026-11-01")];
    const copia = structuredClone(lista);
    receitasEDespesasPorMes(lista, meses, hoje);
    expect(lista).toEqual(copia);
  });
});

describe("investidoPorMes", () => {
  const meses = janelaDeMeses("2026-11-28", 4);

  it("acumula: cada mes soma tudo o que veio ate ali", () => {
    const lista = [inv("aporte", 1000, "2026-08-15"), inv("aporte", 500, "2026-10-02"), inv("resgate", 300, "2026-11-10")];
    expect(investidoPorMes(lista, meses).map((p) => p.investido)).toEqual([1000, 1000, 1500, 1200]);
  });

  it("aporte antes da janela ja conta no primeiro mes", () => {
    expect(investidoPorMes([inv("aporte", 2000, "2025-01-01")], meses).map((p) => p.investido)).toEqual([
      2000, 2000, 2000, 2000,
    ]);
  });

  it("o ultimo dia do mes entra no proprio mes", () => {
    const pontos = investidoPorMes([inv("aporte", 100, "2026-09-30")], janelaDeMeses("2026-11-28", 3));
    expect(pontos.map((p) => p.investido)).toEqual([100, 100, 100]);
    const dia31 = investidoPorMes([inv("aporte", 100, "2026-10-31")], janelaDeMeses("2026-11-28", 3));
    expect(dia31.map((p) => p.investido)).toEqual([0, 100, 100]);
  });

  it("o ultimo ponto bate com o total investido (RN08)", () => {
    const lista = [inv("aporte", 1000, "2026-06-01"), inv("resgate", 250.5, "2026-09-09"), inv("aporte", 80.1, "2026-11-02")];
    const total = 1000 - 250.5 + 80.1;
    const ultimo = investidoPorMes(lista, janelaDeMeses("2026-11-28", 12)).at(-1);
    expect(ultimo?.investido).toBeCloseTo(total, 2);
  });

  it("sem investimentos tudo e zero", () => {
    expect(investidoPorMes([], meses).map((p) => p.investido)).toEqual([0, 0, 0, 0]);
  });
});

describe("variacaoDoInvestido", () => {
  it("e o que mudou dentro da janela", () => {
    const lista = [inv("aporte", 1000, "2026-05-10"), inv("aporte", 400, "2026-10-10"), inv("resgate", 100, "2026-11-10")];
    expect(variacaoDoInvestido(lista, janelaDeMeses("2026-11-28", 3))).toBe(300);
  });

  it("fica negativa quando se resgata mais do que se aportou na janela", () => {
    const lista = [inv("aporte", 1000, "2026-01-10"), inv("resgate", 400, "2026-11-10")];
    expect(variacaoDoInvestido(lista, janelaDeMeses("2026-11-28", 3))).toBe(-400);
  });

  it("aporte antes da janela nao e variacao", () => {
    expect(variacaoDoInvestido([inv("aporte", 1000, "2026-01-10")], janelaDeMeses("2026-11-28", 6))).toBe(0);
  });

  it("a janela de 12 meses em janeiro compara com dezembro do ano anterior", () => {
    const lista = [inv("aporte", 500, "2025-12-20"), inv("aporte", 200, "2026-01-05")];
    expect(variacaoDoInvestido(lista, janelaDeMeses("2026-01-31", 12))).toBe(700);
  });

  it("sem meses: zero", () => {
    expect(variacaoDoInvestido([inv("aporte", 1, "2026-01-01")], [])).toBe(0);
  });
});

describe("totaisDoPeriodo e temDados", () => {
  it("soma receitas, despesas e a sobra", () => {
    const pontos = receitasEDespesasPorMes(
      [mov("receita", 3000, "2026-10-01"), mov("despesa", 1200.4, "2026-10-02"), mov("despesa", 99.6, "2026-11-02")],
      janelaDeMeses("2026-11-28", 3),
      "2026-11-28",
    );
    expect(totaisDoPeriodo(pontos)).toEqual({ receitas: 3000, despesas: 1300, sobra: 1700 });
  });

  it("a sobra pode ser negativa", () => {
    const pontos = receitasEDespesasPorMes([mov("despesa", 50, "2026-11-02")], janelaDeMeses("2026-11-28", 3), "2026-11-28");
    expect(totaisDoPeriodo(pontos).sobra).toBe(-50);
  });

  it("temDados e falso so quando tudo e zero", () => {
    expect(temDados([0, 0, 0])).toBe(false);
    expect(temDados([])).toBe(false);
    expect(temDados([0, 0.01])).toBe(true);
  });
});

import { describe, expect, it } from "vitest";
import type { IndiceDeReferencia, Investimento } from "../account/types";
import { resumir } from "../account/summary";
import { diasEntre } from "../shared/dates";
import { estimarRendimentos, fatorDeRendimento, taxaDoIndice, totaisDoRendimento } from "./yield";
import type { DadosDeMercado } from "./types";

let seq = 0;
const inv = (parcial: Partial<Investimento> = {}): Investimento => ({
  id: `i${seq++}`,
  nome: "Tesouro Selic",
  categoria: "Renda fixa",
  operacao: "aporte",
  valor: 1000,
  data: "2025-11-28",
  idx: "cdi",
  pct: 100,
  ...parcial,
});

const CDI = 13.65;
const SELIC = 13.75;
const dados: DadosDeMercado = { cdi: { valor: CDI, data: "2026-11-26" }, selic: { valor: SELIC, data: null } };
const HOJE = "2026-11-28";

describe("diasEntre", () => {
  it("conta dias corridos", () => {
    expect(diasEntre("2026-11-28", "2026-11-28")).toBe(0);
    expect(diasEntre("2026-11-01", "2026-11-28")).toBe(27);
    expect(diasEntre("2025-11-28", "2026-11-28")).toBe(365);
  });

  it("ano bissexto tem 366", () => {
    expect(diasEntre("2024-02-28", "2025-02-28")).toBe(366);
    expect(diasEntre("2024-02-28", "2024-03-01")).toBe(2);
  });

  it("negativo quando o fim vem antes", () => {
    expect(diasEntre("2026-11-28", "2026-11-20")).toBe(-8);
  });

  it("horario de verao nao muda a contagem (virada de outubro e fevereiro)", () => {
    expect(diasEntre("2026-10-31", "2026-11-01")).toBe(1);
    expect(diasEntre("2026-02-14", "2026-02-22")).toBe(8);
  });
});

describe("fatorDeRendimento", () => {
  it("365 dias a 100% do indice = 1 + taxa", () => {
    expect(fatorDeRendimento(13.65, 100, 365)).toBeCloseTo(1.1365, 10);
  });

  it("percentual do indice multiplica a taxa (110% do CDI)", () => {
    expect(fatorDeRendimento(10, 110, 365)).toBeCloseTo(1.11, 10);
  });

  it("zero dias ou dias negativos nao rendem", () => {
    expect(fatorDeRendimento(13.65, 100, 0)).toBe(1);
    expect(fatorDeRendimento(13.65, 100, -30)).toBe(1);
  });

  it("e juros compostos, nao simples (2 anos)", () => {
    expect(fatorDeRendimento(10, 100, 730)).toBeCloseTo(1.21, 10);
  });
});

describe("taxaDoIndice", () => {
  it("le a taxa do indice ou null se nao carregou", () => {
    expect(taxaDoIndice(dados, "cdi")).toBe(13.65);
    expect(taxaDoIndice({}, "selic")).toBeNull();
  });
});

describe("estimarRendimentos: criterios de aceite", () => {
  it("aporte de R$ 1.000 a 100% do CDI por 12 meses bate com a conta manual", () => {
    const [r] = estimarRendimentos([inv({ data: "2025-11-28" })], dados, HOJE);
    // Conta manual: 1.000 x (1 + 13,65%) = 1.136,50
    expect(r.estimado).toBe(1136.5);
    expect(r.rendimento).toBe(136.5);
    expect(r.investido).toBe(1000);
    expect(r.percentual).toBeCloseTo(13.65, 10);
  });

  it("aporte de hoje estima aproximadamente o proprio valor", () => {
    const [r] = estimarRendimentos([inv({ data: HOJE })], dados, HOJE);
    expect(r.estimado).toBe(1000);
    expect(r.rendimento).toBe(0);
  });
});

describe("estimarRendimentos: datas diferentes", () => {
  const manual = (valor: number, taxa: number, pct: number, dias: number) =>
    Math.round(valor * Math.pow(1 + (taxa / 100) * (pct / 100), dias / 365) * 100) / 100;

  it.each([
    ["1 dia", "2026-11-27", 1],
    ["30 dias", "2026-10-29", 30],
    ["6 meses", "2026-05-30", 182],
    ["18 meses (mais de um ano)", "2025-05-28", 549],
    ["3 anos", "2023-11-28", 1096],
  ])("%s", (_nome, data, dias) => {
    expect(diasEntre(data, HOJE)).toBe(dias);
    const [r] = estimarRendimentos([inv({ data })], dados, HOJE);
    expect(r.estimado).toBe(manual(1000, CDI, 100, dias));
  });

  it("quanto mais antigo o aporte, maior o rendimento", () => {
    const ontem = estimarRendimentos([inv({ data: "2026-11-27" })], dados, HOJE)[0].estimado ?? 0;
    const mes = estimarRendimentos([inv({ data: "2026-10-28" })], dados, HOJE)[0].estimado ?? 0;
    const ano = estimarRendimentos([inv({ data: "2025-11-28" })], dados, HOJE)[0].estimado ?? 0;
    expect(ontem).toBeLessThan(mes);
    expect(mes).toBeLessThan(ano);
  });

  it("aporte com data no futuro nao rende (vale o proprio valor)", () => {
    const [r] = estimarRendimentos([inv({ data: "2026-12-15" })], dados, HOJE);
    expect(r.estimado).toBe(1000);
  });

  it("cada aporte rende a partir da sua propria data", () => {
    const [r] = estimarRendimentos(
      [inv({ data: "2025-11-28", valor: 1000 }), inv({ data: HOJE, valor: 500 })],
      dados,
      HOJE,
    );
    expect(r.investido).toBe(1500);
    expect(r.estimado).toBe(1636.5);
  });

  it("a ordem das linhas nao muda o resultado", () => {
    const a = inv({ data: "2025-11-28" });
    const b = inv({ data: "2026-05-30", valor: 300 });
    expect(estimarRendimentos([a, b], dados, HOJE)).toEqual(estimarRendimentos([b, a], dados, HOJE));
  });
});

describe("estimarRendimentos: indice e percentual", () => {
  it("usa a taxa da Selic quando o investimento acompanha a Selic", () => {
    const [r] = estimarRendimentos([inv({ idx: "selic" })], dados, HOJE);
    expect(r.estimado).toBe(1137.5);
  });

  it("110% do CDI", () => {
    const [r] = estimarRendimentos([inv({ pct: 110 })], dados, HOJE);
    expect(r.estimado).toBe(1150.15);
  });

  it("sem indice, nao ha estimativa: o valor nominal fica so em investido", () => {
    const [r] = estimarRendimentos([inv({ idx: null })], dados, HOJE);
    expect(r).toMatchObject({ investido: 1000, estimado: null, rendimento: null, percentual: null, idx: null });
    expect(r.semTaxa).toBe(false);
  });

  it("indice sem taxa carregada: nao estima e avisa", () => {
    const [r] = estimarRendimentos([inv()], {}, HOJE);
    expect(r).toMatchObject({ estimado: null, rendimento: null, percentual: null, semTaxa: true, investido: 1000 });
  });

  it("o indice vale para o investimento todo, mesmo se so um aporte o informou", () => {
    const [r] = estimarRendimentos(
      [inv({ idx: null, data: "2026-01-10" }), inv({ idx: "cdi", pct: 100, data: "2025-11-28" })],
      dados,
      HOJE,
    );
    expect(r.idx).toBe<IndiceDeReferencia>("cdi");
    expect(r.estimado).toBeGreaterThan(2000);
  });

  it("nomes iguais com outra caixa ou espacos sao o mesmo investimento", () => {
    const r = estimarRendimentos([inv({ nome: "Tesouro Selic" }), inv({ nome: " tesouro selic " })], dados, HOJE);
    expect(r).toHaveLength(1);
    expect(r[0].investido).toBe(2000);
  });

  it("investimentos diferentes ficam separados", () => {
    const r = estimarRendimentos([inv({ nome: "A" }), inv({ nome: "B", idx: null })], dados, HOJE);
    expect(r.map((x) => x.nome).sort()).toEqual(["A", "B"]);
  });
});

describe("estimarRendimentos: resgates", () => {
  it("resgate tira o valor corrigido ate a sua data", () => {
    const r = estimarRendimentos(
      [inv({ data: "2025-11-28", valor: 1000 }), inv({ operacao: "resgate", data: HOJE, valor: 400 })],
      dados,
      HOJE,
    );
    expect(r[0].investido).toBe(600);
    expect(r[0].estimado).toBe(1136.5 - 400);
  });

  it("tudo resgatado no mesmo dia some da lista", () => {
    const r = estimarRendimentos(
      [inv({ data: HOJE, valor: 500 }), inv({ operacao: "resgate", data: HOJE, valor: 500 })],
      dados,
      HOJE,
    );
    expect(r).toEqual([]);
  });

  it("lista vazia devolve lista vazia", () => {
    expect(estimarRendimentos([], dados, HOJE)).toEqual([]);
  });
});

describe("totaisDoRendimento", () => {
  it("soma investido, estimado e rendimento", () => {
    const r = estimarRendimentos(
      [inv({ nome: "A", data: "2025-11-28" }), inv({ nome: "B", idx: null, valor: 500 })],
      dados,
      HOJE,
    );
    // O investimento sem indice entra em Investido, mas nao em Valor estimado nem em Rendimento.
    expect(totaisDoRendimento(r)).toEqual({ investido: 1500, estimado: 1136.5, rendimento: 136.5 });
  });

  it("so investimentos sem indice: total estimado e rendimento ficam sem valor", () => {
    const r = estimarRendimentos([inv({ idx: null, valor: 500 })], dados, HOJE);
    expect(totaisDoRendimento(r)).toEqual({ investido: 500, estimado: null, rendimento: null });
  });

  it("com algum investimento sem taxa, nao mostra total estimado", () => {
    const r = estimarRendimentos([inv({ nome: "A" })], {}, HOJE);
    expect(totaisDoRendimento(r)).toEqual({ investido: 1000, estimado: null, rendimento: null });
  });

  it("sem investimentos, tudo zero", () => {
    expect(totaisDoRendimento([])).toEqual({ investido: 0, estimado: 0, rendimento: 0 });
  });
});

describe("RN13: e so estimativa", () => {
  it("nao altera a lista recebida nem o saldo de Lancamentos", () => {
    const lista = [inv({ data: "2025-11-28" })];
    const copia = structuredClone(lista);
    const movimentacoes = [
      { id: "1", descricao: "Salario", valor: 1000, tipo: "receita" as const, categoria: "Salário", data: "2026-11-05" },
    ];
    const antes = resumir(movimentacoes, HOJE);
    estimarRendimentos(lista, dados, HOJE);
    expect(lista).toEqual(copia);
    expect(resumir(movimentacoes, HOJE)).toEqual(antes);
  });
});

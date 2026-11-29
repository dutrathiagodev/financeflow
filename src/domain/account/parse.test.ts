import { describe, expect, it } from "vitest";
import { exemplo } from "./examples";
import { decodificar, parseCartoes, parseInvestimentos, parseMetas, parseMovimentacoes, parseTema } from "./parse";

describe("validação dos dados externos", () => {
  it("descarta JSON quebrado, estruturas inesperadas e IDs duplicados", () => {
    expect(decodificar("{")).toBeNull();
    expect(parseCartoes({})).toEqual([]);
    const c = exemplo.cartoes[0];
    expect(parseCartoes([null, { ...c, cor: "pink" }, { ...c, limite: -1 }, { ...c, fechamentoDia: 32 }, c, c])).toEqual([c]);
  });
  it("preserva movimentos válidos e normaliza parcelas do PRD", () => {
    const m = exemplo.movimentacoes[0];
    const prd = { ...m, pagamento: undefined, parcela: { numero: 2, total: 3, grupo: "g" } };
    expect(parseMovimentacoes([null, { ...m, data: "2026-02-30" }, { ...m, categoria: "?" },
      { ...prd, parcela: { numero: 4, total: 3 } }, { ...m, tipo: "receita", categoria: "Salário" }, prd]))
      .toEqual([{ ...m, parcela: { atual: 2, total: 3, grupo: "g" } }]);
  });
  it("valida investimentos, metas e tema", () => {
    const i = exemplo.investimentos[0];
    expect(parseInvestimentos([{ ...i, valor: Infinity }, { ...i, idx: "?" }, i])).toEqual([i]);
    expect(parseMetas([{}, { categoria: "Lazer", valor: -5 }, ...exemplo.metas])).toEqual(exemplo.metas);
    expect(parseTema("dark")).toBe("dark");
    expect(parseTema({})).toBeNull();
  });
});

import { expect, it } from "vitest";
import { planilhaDoAno } from "./annual-sheet";
import type { Investimento, Movimentacao } from "./types";

function movimento(data: string, valor: number, tipo: Movimentacao["tipo"] = "receita"): Movimentacao {
  return { id: data, descricao: "Teste", categoria: "Outros", data, valor, tipo };
}

it("RN10: soma os doze meses por categoria e concilia os subtotais de cada mês", () => {
  const entradas = Array.from({ length: 12 }, (_, i) => movimento(`2026-${String(i + 1).padStart(2, "0")}-01`, i + 0.1));
  const planilha = planilhaDoAno(2026, [...entradas, movimento("2026-03-01", 2.3, "despesa")], []);
  expect(planilha.receitas.subtotal.total).toBe(67.2);
  expect(planilha.despesas.subtotal.total).toBe(-2.3);
  expect(planilha.sobra.total).toBe(64.9);
  for (const grupo of [planilha.receitas, planilha.despesas]) {
    for (let mes = 0; mes < 12; mes++) {
      expect(grupo.subtotal.meses[mes]).toBeCloseTo(grupo.linhas.reduce((s, l) => s + l.meses[mes], 0));
    }
    for (const l of grupo.linhas) expect(l.total).toBeCloseTo(l.meses.reduce((a, b) => a + b, 0));
  }
});

it("RN11: transporta dezembro, atravessa meses vazios e apresenta o saldo final do ano", () => {
  const p = planilhaDoAno(2026, [movimento("2025-12-31", 50), movimento("2026-02-01", 10, "despesa"),
    movimento("2026-12-31", 5), movimento("2027-01-01", 999)], []);
  expect(p.anterior.meses.slice(0, 3)).toEqual([50, 50, 40]);
  expect(p.fim.meses.slice(0, 3)).toEqual([50, 40, 40]);
  expect(p.fim.total).toBe(45);
  expect(p.anterior.total).toBeNull();
});

it("apresenta aportes menos resgates sem duplicá-los nas despesas", () => {
  const aporte: Investimento = { id: "a", nome: "Reserva", categoria: "Renda fixa", operacao: "aporte",
    valor: 150, data: "2026-05-10", idx: null, pct: 100 };
  const p = planilhaDoAno(2026, [], [aporte, { ...aporte, id: "b", valor: 25, operacao: "resgate" }]);
  expect(p.investimento.meses[4]).toBe(125);
  expect(p.investimento.total).toBe(125);
  expect(p.fim.total).toBe(0);
});

it("reflete edição e exclusão na lista de origem e usa a data de cada parcela", () => {
  const primeira = { ...movimento("2026-11-30", 12, "despesa"), parcela: { atual: 1, total: 2 } };
  const segunda = { ...primeira, data: "2026-12-30", parcela: { atual: 2, total: 2 } };
  expect(planilhaDoAno(2026, [primeira, segunda], []).sobra.meses.slice(10)).toEqual([-12, -12]);
  expect(planilhaDoAno(2026, [{ ...primeira, valor: 15 }, segunda], []).fim.total).toBe(-27);
  expect(planilhaDoAno(2026, [segunda], []).sobra.meses.slice(10)).toEqual([0, -12]);
});

it("RN10: a planilha não guarda dados, só deriva da lista e não a altera", () => {
  const lista = [movimento("2026-01-05", 100), movimento("2026-01-06", 40, "despesa")];
  const copia = JSON.parse(JSON.stringify(lista));
  const antes = planilhaDoAno(2026, lista, []);
  expect(lista).toEqual(copia);
  expect(planilhaDoAno(2026, lista, [])).toEqual(antes);
  // Editar a lista muda a planilha na hora: nunca discorda dela.
  expect(planilhaDoAno(2026, [lista[0]], []).sobra.total).toBe(100);
  expect(antes.sobra.total).toBe(60);
});

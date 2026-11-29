import { describe, expect, it } from "vitest";
import type { Cartao, Investimento, Meta, Movimentacao } from "./types";

// Confere em tempo de compilacao (npm run typecheck) que os tipos aceitam os exemplos do PRD, secao 5.
describe("modelo de dados do PRD", () => {
  it("aceita movimentacao, cartao, investimento e meta", () => {
    const movimentacao: Movimentacao = {
      id: "a8k2x9qz",
      descricao: "Cinema",
      valor: 42,
      tipo: "despesa",
      categoria: "Lazer",
      data: "2026-11-15",
      cartaoId: "c-inter",
      parcela: { atual: 2, total: 3 },
    };
    const cartao: Cartao = {
      id: "c-inter",
      nome: "Inter",
      limite: 1200,
      fechamentoDia: 5,
      vencimentoDia: 12,
      cor: "laranja",
    };
    const investimento: Investimento = {
      id: "i3p9m1",
      nome: "Tesouro Selic",
      categoria: "Reserva de emergência",
      operacao: "aporte",
      valor: 200,
      data: "2026-11-12",
      idx: "selic",
      pct: 100,
    };
    const meta: Meta = { categoria: "Reserva de emergência", valor: 3000 };

    expect(movimentacao.cartaoId).toBe(cartao.id);
    expect(investimento.categoria).toBe(meta.categoria);
  });
});

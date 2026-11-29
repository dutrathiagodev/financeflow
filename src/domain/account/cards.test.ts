import { describe, expect, it } from "vitest";
import { faturaAberta } from "./cards";
import { adicionarMovimentacao } from "./operations";
import { resumir } from "./summary";
import type { Cartao, RascunhoMovimentacao } from "./types";

const cartao: Cartao = { id: "c", nome: "Teste", cor: "azul", limite: 500, fechamentoDia: 30, vencimentoDia: 7 };
const compra: RascunhoMovimentacao = { tipo: "despesa", categoria: "Lazer", descricao: "Curso", data: "2028-01-31", valor: "100,00", parcelas: 3, cartaoId: "c" };

describe("compras no cartão", () => {
  it("distribui centavos e coloca uma parcela em cada ciclo, inclusive no fevereiro bissexto", () => {
    const resultado = adicionarMovimentacao([], compra, undefined, [cartao]);
    if (!resultado.ok) throw new Error("Compra inválida");
    const mov = resultado.valor;
    expect(mov.map(m => [m.data, m.valor, m.parcela?.atual])).toEqual([
      ["2028-03-31", 33.33, 3], ["2028-03-01", 33.33, 2], ["2028-01-31", 33.34, 1],
    ]);
    expect(faturaAberta(cartao, mov, "2028-02-28")).toMatchObject({ fatura: 33.34, disponivel: 466.66, vence: "2028-03-07" });
    expect(faturaAberta(cartao, mov, "2028-02-29").fatura).toBe(33.33);
    expect(resumir(mov, "2028-02-29").despesas).toBe(33.34);
    expect(resumir(mov, "2028-03-01").despesas).toBe(66.67);
    expect(resumir(mov, "2028-03-31").despesas).toBe(100);
  });

  it("valida tipo de movimento, cartão e quantidade de parcelas", () => {
    for (const parcelas of [0, 13, 1.5]) {
      expect(adicionarMovimentacao([], { ...compra, parcelas }, undefined, [cartao]).ok).toBe(false);
    }
    expect(adicionarMovimentacao([], { ...compra, tipo: "receita", categoria: "Outros" }, undefined, [cartao]).ok).toBe(false);
    expect(adicionarMovimentacao([], compra).ok).toBe(false);
    for (const parcelas of [1, 12]) {
      const resultado = adicionarMovimentacao([], { ...compra, parcelas }, undefined, [cartao]);
      expect(resultado.ok && resultado.valor.length).toBe(parcelas);
    }
  });
});

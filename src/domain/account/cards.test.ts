import { describe, expect, it } from "vitest";
import { dataDaParcela, diaNoMes, validarCartao, faturaAberta, removerCartao } from "./cards";
import { adicionarMovimentacao } from "./operations";
import { resumir } from "./summary";
import type { Cartao, Movimentacao, RascunhoMovimentacao } from "./types";

const cartao: Cartao = { id: "c", nome: "Teste", cor: "azul", limite: 500, fechamentoDia: 30, vencimentoDia: 7 };
const compra: RascunhoMovimentacao = { tipo: "despesa", categoria: "Lazer", descricao: "Curso", data: "2028-01-31", valor: "100,00", parcelas: 3, cartaoId: "c" };

describe("compras no cartão", () => {
  it("distribui centavos e coloca uma parcela em cada ciclo, inclusive no fevereiro bissexto", () => {
    const resultado = adicionarMovimentacao([], compra, undefined, [cartao]);
    if (!resultado.ok) throw new Error("Compra inválida");
    const mov = resultado.valor;
    expect(mov[0].parcela?.grupo).toBeTruthy();
    expect(new Set(mov.map(m => m.parcela?.grupo)).size).toBe(1);
    expect(mov.map(m => [m.data, m.valor, m.parcela?.atual])).toEqual([
      ["2028-03-31", 33.33, 3], ["2028-03-01", 33.33, 2], ["2028-01-31", 33.34, 1],
    ]);
    expect(faturaAberta(cartao, mov, "2028-02-28")).toMatchObject({ fatura: 33.34, disponivel: 466.66, vence: "2028-03-07" });
    expect(faturaAberta(cartao, mov, "2028-02-29").fatura).toBe(0);
    expect(faturaAberta(cartao, mov, "2028-03-01").fatura).toBe(33.33);
    expect(resumir(mov, "2028-02-29").despesas).toBe(33.34);
    expect(resumir(mov, "2028-03-01").despesas).toBe(66.67);
    expect(resumir(mov, "2028-03-31").despesas).toBe(100);
  });

  it("compras com mesma descrição e data recebem grupos independentes", () => {
    const a = adicionarMovimentacao([], compra, undefined, [cartao]);
    const b = adicionarMovimentacao([], compra, undefined, [cartao]);
    if (!a.ok || !b.ok) throw new Error("Compra inválida");
    expect(a.valor[0].parcela?.grupo).not.toBe(b.valor[0].parcela?.grupo);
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

const fechaDia31: Cartao = { ...cartao, fechamentoDia: 31 };
function despesa(data: string, valor: number, campos: Partial<Movimentacao> = {}): Movimentacao {
  return { id: data, descricao: "Compra", data, valor, tipo: "despesa", categoria: "Lazer",
    pagamento: "cartao", cartaoId: cartao.id, ...campos };
}

describe("fatura aberta (RN05)", () => {
  it("fecha em 30 de abril e inclui a compra de 1º de maio no novo ciclo", () => {
    const movimentos = [
      despesa("2026-04-29", 25), despesa("2026-04-30", 70), despesa("2026-05-01", 10.25),
      despesa("2026-05-02", 15, { parcela: { atual: 2, total: 3 } }),
      despesa("2026-05-01", 500, { cartaoId: "outro" }),
    ];
    expect(faturaAberta(fechaDia31, movimentos, "2026-04-29")).toMatchObject({ fatura: 25, vence: "2026-05-07" });
    expect(faturaAberta(fechaDia31, movimentos, "2026-04-30").fatura).toBe(0);
    expect(faturaAberta(fechaDia31, movimentos, "2026-05-01")).toMatchObject({
      fatura: 10.25, disponivel: 489.75, vence: "2026-06-07",
    });
    expect(faturaAberta(fechaDia31, movimentos, "2026-05-02").fatura).toBe(25.25);
  });

  it("calcula o vencimento da fatura aberta ao atravessar dezembro e janeiro", () => {
    const dezembro = despesa("2026-12-30", 100);
    const janeiro = despesa("2027-01-01", 40);
    expect(faturaAberta(fechaDia31, [dezembro, janeiro], dezembro.data)).toMatchObject({
      fatura: 100, disponivel: 400, vence: "2027-01-07",
    });
    expect(faturaAberta(fechaDia31, [dezembro, janeiro], janeiro.data)).toMatchObject({
      fatura: 40, disponivel: 460, vence: "2027-02-07",
    });
  });
});

it("remove apenas o cartão e preserva o histórico, inclusive parcelas futuras (RN06)", () => {
  const parcela = despesa("2027-01-02", 20, { parcela: { atual: 2, total: 3 } });
  const outro = { ...cartao, id: "outro" };
  const movimentos = [despesa("2026-12-02", 20), parcela, despesa("2026-12-03", 30, { cartaoId: outro.id })];
  const conta = { cartoes: [cartao, outro], movimentacoes: movimentos };
  const resultado = removerCartao(conta, cartao.id);
  expect(resultado.cartoes).toEqual([outro]);
  expect(resultado.movimentacoes).toEqual([
    { ...movimentos[0], cartaoId: undefined }, { ...parcela, cartaoId: undefined }, movimentos[2],
  ]);
  expect(conta.cartoes).toHaveLength(2);
  expect(parcela.cartaoId).toBe(cartao.id);
  expect(removerCartao(resultado, cartao.id)).toEqual(resultado);
});

describe("validação de cadastro (FF-0029)", () => {
  const dados = { nome: " Inter ", limite: "1.200,50", cor: "laranja", fechamentoDia: "1", vencimentoDia: "31" };
  it("aceita os dias limites e converte reais", () => {
    expect(validarCartao(dados)).toEqual({ok: true, valor: {nome: "Inter", limite: 1200.5, cor: "laranja", fechamentoDia: 1, vencimentoDia: 31}});
  });
  it("rejeita nome, limite, cor e dias inválidos com um erro por campo", () => {
    const r = validarCartao({nome: " ", limite: "-1", cor: "x", fechamentoDia: "40", vencimentoDia: "0"});
    expect(r.ok).toBe(false);
    if (!r.ok) expect(Object.keys(r.erro).sort()).toEqual(Object.keys(dados).sort());
    expect(validarCartao({...dados, fechamentoDia:"1.5"}).ok).toBe(false);
  });
});
it("fechamento dia 31 em mês de 30 dias usa o último dia do mês", () => {
  expect(diaNoMes("2026-04-01", 0, 31)).toBe("2026-04-30");
});

describe("RN04: cartão só para despesa", () => {
  it("receita com cartão é recusada", () => {
    const receita: RascunhoMovimentacao = { ...compra, tipo: "receita", categoria: "Salário", parcelas: 1 };
    expect(adicionarMovimentacao([], receita, undefined, [cartao])).toEqual({
      ok: false,
      erro: { pagamento: "cartao-invalido" },
    });
  });
});

describe("dataDaParcela", () => {
  it("compra antes do fechamento cai no mês da própria parcela", () => {
    expect(dataDaParcela("2028-01-10", 0, 20)).toBe("2028-01-10");
    expect(dataDaParcela("2028-01-10", 2, 20)).toBe("2028-03-10");
  });

  it("preserva o dia 31 em meses curtos (fevereiro bissexto)", () => {
    expect(dataDaParcela("2028-01-31", 1, 30)).toBe("2028-03-01");
    expect(dataDaParcela("2028-01-31", 2, 30)).toBe("2028-03-31");
  });
});

import { describe, expect, it } from "vitest";
import { resumir } from "./summary";
import {
  investidoEm,
  nomesDosInvestimentos,
  registrarInvestimento,
  totaisDoPortfolio,
  validarInvestimento,
} from "./portfolio";
import type { Investimento, Movimentacao, RascunhoInvestimento } from "./types";

const rascunho = (extra: Partial<RascunhoInvestimento> = {}): RascunhoInvestimento => ({
  nome: "Tesouro Selic",
  categoria: "Reserva de emergência",
  operacao: "aporte",
  valor: "200",
  data: "2026-11-12",
  idx: "selic",
  pct: "100",
  ...extra,
});

const inv = (extra: Partial<Investimento>): Investimento => ({
  id: "x",
  nome: "Tesouro Selic",
  categoria: "Reserva de emergência",
  operacao: "aporte",
  valor: 100,
  data: "2026-11-01",
  idx: "selic",
  pct: 100,
  ...extra,
});

const ids = () => {
  let n = 0;
  return () => `id-${++n}`;
};

describe("totaisDoPortfolio (RN08)", () => {
  it("lista vazia zera tudo", () => {
    expect(totaisDoPortfolio([])).toEqual({ aportes: 0, resgates: 0, investido: 0 });
  });

  it("aporte aumenta o total investido e resgate diminui", () => {
    const aporte = inv({ valor: 300 });
    expect(totaisDoPortfolio([aporte]).investido).toBe(300);
    expect(totaisDoPortfolio([aporte, inv({ operacao: "resgate", valor: 80 })]).investido).toBe(220);
  });

  it("confere os numeros do exemplo do PRD (aportes 1100, resgate 80)", () => {
    const lista = [
      inv({ valor: 200 }),
      inv({ nome: "CDB 100% CDI", valor: 150 }),
      inv({ operacao: "resgate", valor: 80 }),
      inv({ valor: 300 }),
      inv({ nome: "CDB 100% CDI", valor: 150 }),
      inv({ valor: 300 }),
    ];
    expect(totaisDoPortfolio(lista)).toEqual({ aportes: 1100, resgates: 80, investido: 1020 });
  });

  it("nao acumula erro de ponto flutuante", () => {
    const lista = [inv({ valor: 0.1 }), inv({ valor: 0.2 }), inv({ operacao: "resgate", valor: 0.1 })];
    expect(totaisDoPortfolio(lista)).toEqual({ aportes: 0.3, resgates: 0.1, investido: 0.2 });
  });
});

describe("investidoEm", () => {
  const lista = [
    inv({ valor: 500 }),
    inv({ operacao: "resgate", valor: 120 }),
    inv({ nome: "CDB", valor: 1000 }),
  ];

  it("so conta o investimento pedido", () => {
    expect(investidoEm(lista, "Tesouro Selic")).toBe(380);
    expect(investidoEm(lista, "CDB")).toBe(1000);
  });

  it("ignora maiusculas e espacos no nome", () => {
    expect(investidoEm(lista, "  tesouro SELIC ")).toBe(380);
  });

  it("investimento que nao existe tem zero", () => {
    expect(investidoEm(lista, "Bitcoin")).toBe(0);
  });
});

describe("investidoEm por categoria", () => {
  const lista = [
    inv({ nome: "A", categoria: "Reserva de emergência", valor: 100 }),
    inv({ nome: "A", categoria: "Fundos", valor: 50 }),
  ];
  it("sem categoria soma o nome todo; com categoria, so ela", () => {
    expect(investidoEm(lista, "A")).toBe(150);
    expect(investidoEm(lista, "A", "Fundos")).toBe(50);
    expect(investidoEm(lista, "A", "Outros")).toBe(0);
  });
});

describe("nomesDosInvestimentos", () => {
  it("lista cada nome uma vez, na ordem em que aparecem", () => {
    const lista = [inv({ nome: "Tesouro Selic" }), inv({ nome: "CDB" }), inv({ nome: " tesouro selic" })];
    expect(nomesDosInvestimentos(lista)).toEqual(["Tesouro Selic", "CDB"]);
  });

  it("lista vazia nao tem nomes", () => {
    expect(nomesDosInvestimentos([])).toEqual([]);
  });
});

describe("validarInvestimento (RF12)", () => {
  it("aceita um aporte completo e devolve valores limpos", () => {
    const r = validarInvestimento(rascunho({ nome: "  Tesouro Selic ", valor: "1.234,567" }), []);
    expect(r).toEqual({
      ok: true,
      valor: {
        nome: "Tesouro Selic",
        categoria: "Reserva de emergência",
        operacao: "aporte",
        valor: 1234.57,
        data: "2026-11-12",
        idx: "selic",
        pct: 100,
      },
    });
  });

  it("usa a grafia do nome que ja existe, mesmo digitado em minusculas", () => {
    const r = validarInvestimento(rascunho({ nome: " tesouro selic " }), [inv({ nome: "Tesouro Selic" })]);
    expect(r).toMatchObject({ ok: true, valor: { nome: "Tesouro Selic" } });
  });

  it("nome vazio ou so espacos", () => {
    expect(validarInvestimento(rascunho({ nome: "   " }), [])).toEqual({
      ok: false,
      erro: { nome: "nome-vazio" },
    });
  });

  it.each(["", "0", "0,00", "-5", "abc"])("valor %j e invalido", (valor) => {
    expect(validarInvestimento(rascunho({ valor }), [])).toEqual({
      ok: false,
      erro: { valor: "valor-invalido" },
    });
  });

  it("categoria precisa ser da lista de investimentos", () => {
    expect(validarInvestimento(rascunho({ categoria: "Lazer" }), [])).toEqual({
      ok: false,
      erro: { categoria: "categoria-invalida" },
    });
  });

  it("data ausente e data impossivel tem erros diferentes", () => {
    expect(validarInvestimento(rascunho({ data: "" }), [])).toEqual({
      ok: false,
      erro: { data: "data-ausente" },
    });
    expect(validarInvestimento(rascunho({ data: "2026-02-31" }), [])).toEqual({
      ok: false,
      erro: { data: "data-invalida" },
    });
  });

  it("junta os erros de todos os campos de uma vez", () => {
    const r = validarInvestimento(rascunho({ nome: "", valor: "", data: "", categoria: "x" }), []);
    expect(r).toEqual({
      ok: false,
      erro: {
        nome: "nome-vazio",
        valor: "valor-invalido",
        data: "data-ausente",
        categoria: "categoria-invalida",
      },
    });
  });

  it("sem indice, o percentual e ignorado e vale 100", () => {
    const r = validarInvestimento(rascunho({ idx: "", pct: "abc" }), []);
    expect(r).toMatchObject({ ok: true, valor: { idx: null, pct: 100 } });
  });

  it("com indice, le o percentual (110 = 110% do CDI)", () => {
    const r = validarInvestimento(rascunho({ idx: "cdi", pct: "110" }), []);
    expect(r).toMatchObject({ ok: true, valor: { idx: "cdi", pct: 110 } });
  });

  it("com indice e percentual vazio, vale 100", () => {
    const r = validarInvestimento(rascunho({ idx: "cdi", pct: "" }), []);
    expect(r).toMatchObject({ ok: true, valor: { pct: 100 } });
  });

  it.each(["0", "-10", "abc", "1001"])("percentual %j e invalido quando ha indice", (pct) => {
    expect(validarInvestimento(rascunho({ idx: "cdi", pct }), [])).toEqual({
      ok: false,
      erro: { pct: "percentual-invalido" },
    });
  });
});

describe("resgate (RF13 / RN08)", () => {
  const lista = [inv({ valor: 300 }), inv({ nome: "CDB", valor: 50 })];
  const resgate = (extra: Partial<RascunhoInvestimento>) =>
    rascunho({ operacao: "resgate", ...extra });

  it("mesmo nome em duas categorias: o resgate vale so para a categoria escolhida", () => {
    const duas = [
      inv({ nome: "A", categoria: "Reserva de emergência", valor: 100 }),
      inv({ nome: "A", categoria: "Fundos", valor: 50 }),
    ];
    const pedido = (categoria: string, valor: string) =>
      validarInvestimento(resgate({ nome: "A", categoria, valor }), duas);
    expect(pedido("Reserva de emergência", "120")).toEqual({
      ok: false,
      erro: { valor: "resgate-acima-do-investido" },
    });
    expect(pedido("Reserva de emergência", "100").ok).toBe(true);
    expect(pedido("Fundos", "50").ok).toBe(true);
    expect(pedido("Fundos", "50,01").ok).toBe(false);
  });

  it("nao da para resgatar antes de aportar: o limite conta so o que existia ate a data do resgate", () => {
    const aportado = [inv({ nome: "B", valor: 1000, data: "2026-11-28" })];
    const antes = validarInvestimento(resgate({ nome: "B", valor: "1000", data: "2026-11-20" }), aportado);
    expect(antes).toEqual({ ok: false, erro: { valor: "resgate-acima-do-investido" } });
    expect(validarInvestimento(resgate({ nome: "B", valor: "1000", data: "2026-11-28" }), aportado).ok).toBe(true);
    expect(investidoEm(aportado, "B", undefined, "2026-11-27")).toBe(0);
  });

  it("dentro do investido e aceito", () => {
    expect(validarInvestimento(resgate({ valor: "120" }), lista).ok).toBe(true);
  });

  it("exatamente o que esta investido e aceito (zera o investimento)", () => {
    expect(validarInvestimento(resgate({ valor: "300" }), lista).ok).toBe(true);
  });

  it("acima do investido e bloqueado com erro especifico no campo valor", () => {
    expect(validarInvestimento(resgate({ valor: "300,01" }), lista)).toEqual({
      ok: false,
      erro: { valor: "resgate-acima-do-investido" },
    });
  });

  it("o limite e por investimento, nao o total da carteira", () => {
    // Carteira tem 350, mas o CDB so tem 50.
    expect(validarInvestimento(resgate({ nome: "CDB", valor: "100" }), lista)).toEqual({
      ok: false,
      erro: { valor: "resgate-acima-do-investido" },
    });
  });

  it("investimento sem nenhum aporte nao tem o que resgatar", () => {
    expect(validarInvestimento(resgate({ nome: "Bitcoin", valor: "1" }), lista)).toEqual({
      ok: false,
      erro: { valor: "resgate-acima-do-investido" },
    });
  });

  it("depois de um resgate, o limite diminui", () => {
    const depois = [...lista, inv({ operacao: "resgate", valor: 250 })];
    expect(validarInvestimento(resgate({ valor: "51" }), depois).ok).toBe(false);
    expect(validarInvestimento(resgate({ valor: "50" }), depois).ok).toBe(true);
  });

  it("valor invalido continua sendo valor-invalido, nao erro de saldo", () => {
    expect(validarInvestimento(resgate({ valor: "0" }), lista)).toEqual({
      ok: false,
      erro: { valor: "valor-invalido" },
    });
  });

  it("um aporte nunca e limitado pelo saldo", () => {
    expect(validarInvestimento(rascunho({ valor: "999999" }), []).ok).toBe(true);
  });
});

describe("registrarInvestimento", () => {
  it("adiciona com o id gerado e sem mutar a lista original", () => {
    const original: Investimento[] = [];
    const r = registrarInvestimento(original, rascunho(), ids());
    expect(r.ok && r.valor).toHaveLength(1);
    expect(r.ok && r.valor[0].id).toBe("id-1");
    expect(original).toEqual([]);
  });

  it("rascunho invalido nao altera nada e devolve os erros", () => {
    expect(registrarInvestimento([], rascunho({ nome: "" }), ids())).toEqual({
      ok: false,
      erro: { nome: "nome-vazio" },
    });
  });

  it("aporte aumenta o total investido; resgate diminui", () => {
    const gerar = ids();
    const a = registrarInvestimento([], rascunho({ valor: "500" }), gerar);
    if (!a.ok) throw new Error("aporte falhou");
    expect(totaisDoPortfolio(a.valor).investido).toBe(500);
    const r = registrarInvestimento(a.valor, rascunho({ operacao: "resgate", valor: "200" }), gerar);
    if (!r.ok) throw new Error("resgate falhou");
    expect(totaisDoPortfolio(r.valor).investido).toBe(300);
  });

  it("resgate acima do investido nao e salvo", () => {
    const gerar = ids();
    const a = registrarInvestimento([], rascunho({ valor: "100" }), gerar);
    if (!a.ok) throw new Error("aporte falhou");
    const r = registrarInvestimento(a.valor, rascunho({ operacao: "resgate", valor: "100,01" }), gerar);
    expect(r).toEqual({ ok: false, erro: { valor: "resgate-acima-do-investido" } });
    expect(a.valor).toHaveLength(1);
  });

  it("deixa o mais recente no topo e, no mesmo dia, o recem registrado em cima", () => {
    const gerar = ids();
    const a = registrarInvestimento([], rascunho({ data: "2026-11-01" }), gerar);
    const b = registrarInvestimento(a.ok ? a.valor : [], rascunho({ data: "2026-11-20" }), gerar);
    const c = registrarInvestimento(b.ok ? b.valor : [], rascunho({ data: "2026-11-20" }), gerar);
    expect(c.ok && c.valor.map((i) => i.id)).toEqual(["id-3", "id-2", "id-1"]);
  });
});

describe("RN07: investimento nao e despesa", () => {
  it("o resumo de Lancamentos nao muda por causa de aportes e resgates", () => {
    const movimentacoes: Movimentacao[] = [
      { id: "1", descricao: "Salário", valor: 1000, tipo: "receita", categoria: "Salário", data: "2026-11-05" },
      { id: "2", descricao: "Almoço", valor: 25.5, tipo: "despesa", categoria: "Alimentação", data: "2026-11-06" },
    ];
    const antes = resumir(movimentacoes, "2026-11-28");
    const gerar = ids();
    const a = registrarInvestimento([], rascunho({ valor: "400" }), gerar);
    registrarInvestimento(a.ok ? a.valor : [], rascunho({ operacao: "resgate", valor: "100" }), gerar);
    expect(resumir(movimentacoes, "2026-11-28")).toEqual(antes);
    expect(antes).toEqual({ receitas: 1000, despesas: 25.5, saldo: 974.5 });
  });
});

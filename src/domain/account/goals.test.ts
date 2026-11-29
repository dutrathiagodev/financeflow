import { describe, expect, it } from "vitest";
import {
  definirMeta,
  divisaoPorCategoria,
  investidoPorCategoria,
  percentualDaMeta,
  progressoDasMetas,
  removerMeta,
  validarMeta,
} from "./goals";
import { resumir } from "./summary";
import type { CategoriaDeInvestimento, Investimento, Meta, Movimentacao } from "./types";

let seq = 0;
const inv = (
  categoria: CategoriaDeInvestimento,
  valor: number,
  operacao: Investimento["operacao"] = "aporte",
): Investimento => ({
  id: `i${seq++}`,
  nome: `Inv ${categoria}`,
  categoria,
  operacao,
  valor,
  data: "2026-11-10",
  idx: null,
  pct: 100,
});

describe("investidoPorCategoria", () => {
  it("soma aportes e subtrai resgates de cada categoria", () => {
    const mapa = investidoPorCategoria([
      inv("Renda fixa", 1000),
      inv("Renda fixa", 300, "resgate"),
      inv("Fundos", 500),
    ]);
    expect(mapa.get("Renda fixa")).toBe(700);
    expect(mapa.get("Fundos")).toBe(500);
  });

  it("omite categorias zeradas", () => {
    const mapa = investidoPorCategoria([inv("Fundos", 200), inv("Fundos", 200, "resgate")]);
    expect(mapa.size).toBe(0);
  });
});

describe("divisaoPorCategoria (RF14)", () => {
  it("devolve valor e % de cada categoria, da maior para a menor", () => {
    const divisao = divisaoPorCategoria([
      inv("Fundos", 250),
      inv("Reserva de emergência", 750),
    ]);
    expect(divisao).toEqual([
      { categoria: "Reserva de emergência", valor: 750, pct: 75 },
      { categoria: "Fundos", valor: 250, pct: 25 },
    ]);
  });

  it("uma categoria so ocupa 100%", () => {
    expect(divisaoPorCategoria([inv("Outros", 80)])).toEqual([
      { categoria: "Outros", valor: 80, pct: 100 },
    ]);
  });

  it("sem investimentos devolve lista vazia, sem dividir por zero", () => {
    expect(divisaoPorCategoria([])).toEqual([]);
  });

  it("arredonda para inteiro (1/3 = 33%)", () => {
    const divisao = divisaoPorCategoria([inv("Fundos", 100), inv("Outros", 200)]);
    expect(divisao.map((d) => d.pct)).toEqual([67, 33]);
  });
});

describe("percentualDaMeta (RN09)", () => {
  it("investido / meta em %", () => {
    expect(percentualDaMeta(1200, 3000)).toBe(40);
  });

  it("acima da meta mostra 100%, nao mais", () => {
    expect(percentualDaMeta(4500, 3000)).toBe(100);
    expect(percentualDaMeta(3000, 3000)).toBe(100);
  });

  it("nada investido ou meta zerada vale 0 (sem erro)", () => {
    expect(percentualDaMeta(0, 3000)).toBe(0);
    expect(percentualDaMeta(-50, 3000)).toBe(0);
    expect(percentualDaMeta(100, 0)).toBe(0);
  });
});

describe("progressoDasMetas", () => {
  const metas: Meta[] = [{ categoria: "Reserva de emergência", valor: 3000 }];

  it("sem metas nao ha progresso para mostrar (a barra nao aparece)", () => {
    expect(progressoDasMetas([inv("Renda fixa", 500)], [])).toEqual([]);
  });

  it("calcula investido, %, o que falta e se foi atingida", () => {
    const [p] = progressoDasMetas([inv("Reserva de emergência", 1200)], metas);
    expect(p).toEqual({
      categoria: "Reserva de emergência",
      investido: 1200,
      meta: 3000,
      pct: 40,
      falta: 1800,
      atingida: false,
    });
  });

  it("investido acima da meta: 100%, falta 0, atingida", () => {
    const [p] = progressoDasMetas([inv("Reserva de emergência", 3500)], metas);
    expect(p).toMatchObject({ pct: 100, falta: 0, atingida: true, investido: 3500 });
  });

  it("meta de categoria sem investimento comeca em 0%", () => {
    const [p] = progressoDasMetas([], metas);
    expect(p).toMatchObject({ investido: 0, pct: 0, falta: 3000, atingida: false });
  });

  it("so conta a categoria da meta", () => {
    const [p] = progressoDasMetas([inv("Fundos", 900), inv("Reserva de emergência", 600)], metas);
    expect(p.investido).toBe(600);
  });

  it("segue a ordem das categorias do PRD", () => {
    const duas: Meta[] = [
      { categoria: "Fundos", valor: 100 },
      { categoria: "Reserva de emergência", valor: 100 },
    ];
    expect(progressoDasMetas([], duas).map((p) => p.categoria)).toEqual([
      "Reserva de emergência",
      "Fundos",
    ]);
  });
});

describe("validarMeta / definirMeta / removerMeta (RN09)", () => {
  it("aceita categoria da lista e valor maior que zero", () => {
    expect(validarMeta({ categoria: "Fundos", valor: "1.500,50" })).toEqual({
      ok: true,
      valor: { categoria: "Fundos", valor: 1500.5 },
    });
  });

  it("recusa valor vazio, zero ou negativo", () => {
    for (const valor of ["", "0", "-10", "abc"]) {
      expect(validarMeta({ categoria: "Fundos", valor })).toEqual({
        ok: false,
        erro: { valor: "valor-invalido" },
      });
    }
  });

  it("recusa categoria fora da lista", () => {
    expect(validarMeta({ categoria: "Cripto", valor: "100" })).toEqual({
      ok: false,
      erro: { categoria: "categoria-invalida" },
    });
  });

  it("define a primeira meta", () => {
    const r = definirMeta([], { categoria: "Fundos", valor: "100" });
    expect(r).toEqual({ ok: true, valor: [{ categoria: "Fundos", valor: 100 }] });
  });

  it("alterar troca a meta da mesma categoria, sem duplicar", () => {
    const antes: Meta[] = [
      { categoria: "Fundos", valor: 100 },
      { categoria: "Outros", valor: 50 },
    ];
    const r = definirMeta(antes, { categoria: "Fundos", valor: "250" });
    expect(r.ok && r.valor).toHaveLength(2);
    expect(r.ok && r.valor.find((m) => m.categoria === "Fundos")?.valor).toBe(250);
  });

  it("remover tira so a meta da categoria e nao muda a lista original", () => {
    const antes: Meta[] = [
      { categoria: "Fundos", valor: 100 },
      { categoria: "Outros", valor: 50 },
    ];
    expect(removerMeta(antes, "Fundos")).toEqual([{ categoria: "Outros", valor: 50 }]);
    expect(antes).toHaveLength(2);
  });

  it("remover categoria sem meta mantem a lista", () => {
    expect(removerMeta([{ categoria: "Outros", valor: 50 }], "Fundos")).toHaveLength(1);
  });
});

describe("meta e investimento nao mudam o saldo do topo", () => {
  it("resumir so olha as movimentacoes", () => {
    const movimentacoes: Movimentacao[] = [
      { id: "1", descricao: "Salário", valor: 1000, tipo: "receita", categoria: "Salário", data: "2026-11-05" },
    ];
    const antes = resumir(movimentacoes, "2026-11-28");
    progressoDasMetas([inv("Fundos", 900)], [{ categoria: "Fundos", valor: 100 }]);
    expect(resumir(movimentacoes, "2026-11-28")).toEqual(antes);
    expect(antes.saldo).toBe(1000);
  });
});

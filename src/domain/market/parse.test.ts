import { describe, expect, it } from "vitest";
import {
  lerCacheDeMercado,
  lerCotacoes,
  lerDataDoBanco,
  lerNumeroExterno,
  lerSerieDoBanco,
} from "./parse";

describe("lerNumeroExterno", () => {
  it("aceita numero e texto numerico com ponto", () => {
    expect(lerNumeroExterno(13.75)).toBe(13.75);
    expect(lerNumeroExterno("13.75")).toBe(13.75);
    expect(lerNumeroExterno(" -0.9 ")).toBe(-0.9);
    expect(lerNumeroExterno("334450")).toBe(334450);
  });

  it("recusa o que nao e numero confiavel", () => {
    for (const v of ["", "abc", "1,5", "1e3", "NaN", "Infinity", NaN, Infinity, null, undefined, {}, [], true]) {
      expect(lerNumeroExterno(v)).toBeNull();
    }
  });
});

describe("lerDataDoBanco", () => {
  it("converte dd/mm/aaaa para ISO", () => {
    expect(lerDataDoBanco("26/11/2026")).toBe("2026-11-26");
  });

  it("recusa formato errado e data que nao existe", () => {
    for (const v of ["2026-11-26", "31/02/2026", "26/11/26", "", null, 20261126]) {
      expect(lerDataDoBanco(v)).toBeNull();
    }
  });
});

describe("lerSerieDoBanco (Selic, CDI, IPCA)", () => {
  it("le a resposta real do Banco Central", () => {
    expect(lerSerieDoBanco([{ data: "26/11/2026", valor: "13.65" }])).toEqual({
      ok: true,
      valor: { valor: 13.65, data: "2026-11-26" },
    });
  });

  it("usa o ultimo item da lista", () => {
    const r = lerSerieDoBanco([
      { data: "01/10/2026", valor: "4.00" },
      { data: "01/11/2026", valor: "4.63" },
    ]);
    expect(r).toEqual({ ok: true, valor: { valor: 4.63, data: "2026-11-01" } });
  });

  it("aceita IPCA negativo (deflacao)", () => {
    expect(lerSerieDoBanco([{ data: "01/10/2026", valor: "-0.40" }])).toMatchObject({ ok: true });
  });

  it("data ruim nao derruba o valor", () => {
    expect(lerSerieDoBanco([{ data: "ontem", valor: "10.5" }])).toEqual({
      ok: true,
      valor: { valor: 10.5, data: null },
    });
  });

  it("recusa tudo que nao tem o formato esperado", () => {
    const ruins: unknown[] = [
      null,
      undefined,
      "texto",
      42,
      {},
      [],
      [null],
      [{}],
      [{ data: "26/11/2026" }],
      [{ data: "26/11/2026", valor: "abc" }],
      [{ data: "26/11/2026", valor: "99999" }],
      [{ data: "26/11/2026", valor: "-500" }],
      { erro: "Serie nao encontrada" },
    ];
    for (const r of ruins) expect(lerSerieDoBanco(r)).toEqual({ ok: false, erro: "resposta-invalida" });
  });
});

describe("lerCotacoes (dolar, euro, bitcoin)", () => {
  const real = {
    USDBRL: { code: "USD", bid: "5.5582", pctChange: "-1.647408" },
    EURBRL: { code: "EUR", bid: "6.0774", pctChange: "-1.963188" },
    BTCBRL: { code: "BTC", bid: "334450", pctChange: "-1.289" },
  };

  it("le a resposta real da AwesomeAPI", () => {
    expect(lerCotacoes(real)).toEqual({
      usd: { valor: 5.5582, variacao: -1.647408 },
      eur: { valor: 6.0774, variacao: -1.963188 },
      btc: { valor: 334450, variacao: -1.289 },
    });
  });

  it("moeda invalida fica de fora e as outras continuam", () => {
    const r = lerCotacoes({ ...real, EURBRL: { bid: "abc" }, BTCBRL: { bid: "0" } });
    expect(Object.keys(r)).toEqual(["usd"]);
  });

  it("sem variacao valida, mantem a cotacao com variacao nula", () => {
    expect(lerCotacoes({ USDBRL: { bid: "5.5" } })).toEqual({ usd: { valor: 5.5, variacao: null } });
    expect(lerCotacoes({ USDBRL: { bid: "5.5", pctChange: "999999" } })).toEqual({
      usd: { valor: 5.5, variacao: null },
    });
  });

  it("cotacao negativa ou zerada e recusada", () => {
    expect(lerCotacoes({ USDBRL: { bid: "-5" } })).toEqual({});
  });

  it("lixo vira objeto vazio, sem lancar erro", () => {
    for (const v of [null, undefined, "x", 1, [], { status: 404, code: "CoinNotExist" }]) {
      expect(lerCotacoes(v)).toEqual({});
    }
  });
});

describe("lerCacheDeMercado (localStorage)", () => {
  const dados = {
    selic: { valor: 13.65, data: "2026-11-26" },
    usd: { valor: 5.55, variacao: -1.2 },
  };

  it("le o que foi guardado", () => {
    expect(lerCacheDeMercado(JSON.stringify({ dados, em: 1_000 }))).toEqual({ dados, em: 1_000 });
  });

  it("sem nada guardado ou JSON quebrado volta null", () => {
    expect(lerCacheDeMercado(null)).toBeNull();
    expect(lerCacheDeMercado("")).toBeNull();
    expect(lerCacheDeMercado("{quebrado")).toBeNull();
    expect(lerCacheDeMercado("null")).toBeNull();
    expect(lerCacheDeMercado("[]")).toBeNull();
  });

  it("exige horario valido", () => {
    for (const em of [undefined, "agora", 0, -5, null]) {
      expect(lerCacheDeMercado(JSON.stringify({ dados, em }))).toBeNull();
    }
  });

  it("descarta so o campo ruim e mantem os outros", () => {
    const texto = JSON.stringify({
      dados: { ...dados, cdi: { valor: "13", data: null }, eur: { valor: -1, variacao: null }, btc: 7 },
      em: 5,
    });
    expect(lerCacheDeMercado(texto)).toEqual({ dados, em: 5 });
  });

  it("sem nenhum dado valido volta null", () => {
    expect(lerCacheDeMercado(JSON.stringify({ dados: { selic: "x" }, em: 5 }))).toBeNull();
    expect(lerCacheDeMercado(JSON.stringify({ dados: {}, em: 5 }))).toBeNull();
  });
});

it("normaliza o cache legado para o formato lido pelo painel", () => {
  expect(lerCacheDeMercado(JSON.stringify({em: 1, dados: {usd: {v: 5, var: -0.3}, selic: {v: 14, data: "20/11/2026"}}}))).toEqual({em: 1, dados: {usd: {valor: 5, variacao: -0.3}, selic: {valor: 14, data: "2026-11-20"}}});
});

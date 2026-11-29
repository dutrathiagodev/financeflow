import { describe, expect, it } from "vitest";
import { buscarJson, type Fetcher } from "./http";
import { criarRepositorioDeMercado, URL_DE_COTACOES, urlDoBanco } from "./http-market-repository";

const json = (corpo: unknown, status = 200) =>
  new Response(JSON.stringify(corpo), { status, headers: { "content-type": "application/json" } });

const BANCO = {
  [urlDoBanco(432)]: [{ data: "09/12/2026", valor: "13.75" }],
  [urlDoBanco(4389)]: [{ data: "26/11/2026", valor: "13.65" }],
  [urlDoBanco(13522)]: [{ data: "01/10/2026", valor: "4.63" }],
};
const CAMBIO = {
  USDBRL: { bid: "5.5582", pctChange: "-1.647408" },
  EURBRL: { bid: "6.0774", pctChange: "-1.963188" },
  BTCBRL: { bid: "334450", pctChange: "-1.289" },
};

/** Fetcher falso: responde pela URL, e devolve o que `falhas` mandar para as demais. */
function fetcherDe(respostas: Record<string, () => Response | Promise<Response>>): Fetcher {
  return async (url) => {
    const resposta = respostas[url];
    if (!resposta) throw new TypeError("Failed to fetch");
    return resposta();
  };
}

const tudoOk = (): Record<string, () => Response> => ({
  ...Object.fromEntries(Object.entries(BANCO).map(([url, corpo]) => [url, () => json(corpo)])),
  [URL_DE_COTACOES]: () => json(CAMBIO),
});

describe("buscarJson", () => {
  it("devolve o JSON quando a API responde 200", async () => {
    const r = await buscarJson(fetcherDe({ a: () => json({ x: 1 }) }), "a");
    expect(r).toEqual({ tipo: "ok", json: { x: 1 } });
  });

  it("status de erro vira tipo erro", async () => {
    expect(await buscarJson(fetcherDe({ a: () => json({}, 500) }), "a")).toEqual({ tipo: "erro" });
  });

  it("corpo que nao e JSON vira tipo erro", async () => {
    const r = await buscarJson(fetcherDe({ a: () => new Response("<html>") }), "a");
    expect(r).toEqual({ tipo: "erro" });
  });

  it("falha de rede vira tipo rede, sem lancar", async () => {
    expect(await buscarJson(fetcherDe({}), "a")).toEqual({ tipo: "rede" });
  });

  it("desiste depois do tempo limite", async () => {
    const preso: Fetcher = (_url, init) =>
      new Promise((_resolve, rejeitar) => {
        init?.signal?.addEventListener("abort", () => rejeitar(new DOMException("abort", "AbortError")));
      });
    expect(await buscarJson(preso, "a", 20)).toEqual({ tipo: "rede" });
  });
});

describe("criarRepositorioDeMercado", () => {
  it("junta Banco Central e AwesomeAPI e converte para os dados do dominio", async () => {
    const r = await criarRepositorioDeMercado(fetcherDe(tudoOk())).buscar();
    expect(r.semRede).toBe(false);
    expect(r.dados).toEqual({
      selic: { valor: 13.75, data: "2026-12-09" },
      cdi: { valor: 13.65, data: "2026-11-26" },
      ipca: { valor: 4.63, data: "2026-10-01" },
      usd: { valor: 5.5582, variacao: -1.647408 },
      eur: { valor: 6.0774, variacao: -1.963188 },
      btc: { valor: 334450, variacao: -1.289 },
    });
  });

  it("uma API fora do ar nao derruba as outras", async () => {
    const respostas = { ...tudoOk(), [URL_DE_COTACOES]: () => json({}, 503) };
    const r = await criarRepositorioDeMercado(fetcherDe(respostas)).buscar();
    expect(Object.keys(r.dados).sort()).toEqual(["cdi", "ipca", "selic"]);
    expect(r.semRede).toBe(false);
  });

  it("resposta com formato inesperado e ignorada na borda", async () => {
    const respostas = {
      ...tudoOk(),
      [urlDoBanco(432)]: () => json({ erro: "indisponivel" }),
      [urlDoBanco(4389)]: () => json([{ data: "26/11/2026", valor: "<script>" }]),
      [URL_DE_COTACOES]: () => json({ USDBRL: { bid: "abc" }, EURBRL: null, BTCBRL: { bid: "1" } }),
    };
    const r = await criarRepositorioDeMercado(fetcherDe(respostas)).buscar();
    expect(Object.keys(r.dados).sort()).toEqual(["btc", "ipca"]);
  });

  it("sem internet: nada de dados e semRede verdadeiro", async () => {
    const r = await criarRepositorioDeMercado(fetcherDe({})).buscar();
    expect(r).toEqual({ dados: {}, semRede: true });
  });

  it("APIs responderam com erro (nao e falta de rede)", async () => {
    const todas = Object.fromEntries(
      [...Object.keys(BANCO), URL_DE_COTACOES].map((url) => [url, () => json({}, 500)]),
    );
    const r = await criarRepositorioDeMercado(fetcherDe(todas)).buscar();
    expect(r).toEqual({ dados: {}, semRede: false });
  });
});

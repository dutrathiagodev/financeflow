import { describe, expect, it, vi } from "vitest";
import type {
  DependenciasDoMercado,
  MarketCache,
  RespostaDeMercado,
} from "@/application/ports/market-repository";
import { VALIDADE_DO_CACHE_MS } from "@/domain/market/cache";
import type { CacheDeMercado, DadosDeMercado } from "@/domain/market/types";
import { carregarMercado } from "./carregar-mercado";

const taxa = (valor: number) => ({ valor, data: "2026-11-26" });
const cot = (valor: number) => ({ valor, variacao: 0.5 });

const completo: DadosDeMercado = {
  selic: taxa(13.75),
  cdi: taxa(13.65),
  ipca: taxa(4.63),
  usd: cot(5.55),
  eur: cot(6.07),
  btc: cot(334450),
};

const AGORA = 10_000_000;

function montar(opcoes: {
  guardado?: CacheDeMercado | null;
  resposta?: RespostaDeMercado | Error;
  online?: boolean;
  agora?: number;
}) {
  let guardado = opcoes.guardado ?? null;
  const cache: MarketCache = {
    ler: () => guardado,
    guardar: vi.fn((c: CacheDeMercado) => {
      guardado = c;
    }),
  };
  const buscar = vi.fn(async () => {
    const r = opcoes.resposta ?? { dados: completo, semRede: false };
    if (r instanceof Error) throw r;
    return r;
  });
  const deps: DependenciasDoMercado = {
    repositorio: { buscar },
    cache,
    agora: () => opcoes.agora ?? AGORA,
    online: () => opcoes.online ?? true,
  };
  return { deps, buscar, cache };
}

describe("carregarMercado: primeira vez", () => {
  it("busca, guarda no cache e devolve atualizado", async () => {
    const { deps, buscar, cache } = montar({});
    const estado = await carregarMercado(deps);
    expect(buscar).toHaveBeenCalledTimes(1);
    expect(cache.guardar).toHaveBeenCalledWith({ dados: completo, em: AGORA });
    expect(estado).toEqual({ situacao: "atualizado", dados: completo, em: AGORA, faltando: [] });
  });
});

describe("carregarMercado: cache de 1 hora", () => {
  it("segundo carregamento em menos de 1 h nao chama a API", async () => {
    const { deps, buscar } = montar({ guardado: { dados: completo, em: AGORA - VALIDADE_DO_CACHE_MS + 1000 } });
    const estado = await carregarMercado(deps);
    expect(buscar).not.toHaveBeenCalled();
    expect(estado).toMatchObject({ situacao: "atualizado", dados: completo, em: AGORA - VALIDADE_DO_CACHE_MS + 1000 });
  });

  it("com 1 h ou mais, busca de novo", async () => {
    const { deps, buscar } = montar({ guardado: { dados: completo, em: AGORA - VALIDADE_DO_CACHE_MS } });
    await carregarMercado(deps);
    expect(buscar).toHaveBeenCalledTimes(1);
  });

  it("o botao Atualizar (forcar) busca mesmo com cache novo", async () => {
    const { deps, buscar } = montar({ guardado: { dados: completo, em: AGORA - 1000 } });
    await carregarMercado(deps, true);
    expect(buscar).toHaveBeenCalledTimes(1);
  });

  it("chamar duas vezes seguidas so busca na primeira", async () => {
    const { deps, buscar } = montar({});
    await carregarMercado(deps);
    await carregarMercado(deps);
    expect(buscar).toHaveBeenCalledTimes(1);
  });
});

describe("carregarMercado: sem internet (RN14)", () => {
  it("mostra o ultimo valor guardado e nem tenta a API", async () => {
    const velho = { dados: completo, em: AGORA - 5 * VALIDADE_DO_CACHE_MS };
    const { deps, buscar } = montar({ guardado: velho, online: false });
    const estado = await carregarMercado(deps, true);
    expect(buscar).not.toHaveBeenCalled();
    expect(estado).toEqual({ situacao: "sem-internet", dados: completo, em: velho.em, faltando: [] });
  });

  it("sem nada guardado, devolve vazio e sem data (so o aviso)", async () => {
    const { deps } = montar({ online: false });
    const estado = await carregarMercado(deps);
    expect(estado.situacao).toBe("sem-internet");
    expect(estado.dados).toEqual({});
    expect(estado.em).toBeNull();
    expect(estado.faltando).toHaveLength(6);
  });

  it("navegador diz que ha internet, mas a rede caiu: tambem vira sem-internet", async () => {
    const velho = { dados: completo, em: 1 };
    const { deps } = montar({ guardado: velho, resposta: { dados: {}, semRede: true } });
    const estado = await carregarMercado(deps);
    expect(estado).toMatchObject({ situacao: "sem-internet", dados: completo, em: 1 });
  });
});

describe("carregarMercado: erro das APIs (RN14)", () => {
  it("com internet e tudo falhando, mantem o ultimo valor e nao grava cache novo", async () => {
    const velho = { dados: completo, em: 1 };
    const { deps, cache } = montar({ guardado: velho, resposta: { dados: {}, semRede: false } });
    const estado = await carregarMercado(deps);
    expect(estado).toMatchObject({ situacao: "erro", dados: completo, em: 1 });
    expect(cache.guardar).not.toHaveBeenCalled();
  });

  it("sem cache e sem resposta, so erro", async () => {
    const { deps } = montar({ resposta: { dados: {}, semRede: false } });
    const estado = await carregarMercado(deps);
    expect(estado).toMatchObject({ situacao: "erro", dados: {}, em: null });
  });

  it("repositorio que lanca excecao nao derruba o app", async () => {
    const { deps } = montar({ resposta: new Error("boom"), guardado: { dados: completo, em: 1 } });
    const estado = await carregarMercado(deps);
    expect(estado).toMatchObject({ situacao: "erro", dados: completo });
  });
});

describe("carregarMercado: resposta parcial", () => {
  it("nao carimba o cache como novo: a proxima abertura busca de novo", async () => {
    const velho = { dados: completo, em: AGORA - 2 * VALIDADE_DO_CACHE_MS };
    const parcial = { dados: { selic: taxa(14) }, semRede: false };
    const { deps, cache, buscar } = montar({ guardado: velho, resposta: parcial });
    await carregarMercado(deps);
    expect(cache.guardar).toHaveBeenCalledWith(expect.objectContaining({ em: velho.em }));
    await carregarMercado(deps);
    expect(buscar).toHaveBeenCalledTimes(2);
  });

  it("sem cache anterior, resposta parcial tambem nao fica como fresca", async () => {
    const parcial = { dados: { selic: taxa(14) }, semRede: false };
    const { deps, buscar } = montar({ resposta: parcial });
    await carregarMercado(deps);
    await carregarMercado(deps);
    expect(buscar).toHaveBeenCalledTimes(2);
  });

  it("o que veio entra por cima, o que faltou mantem o ultimo valor e e avisado", async () => {
    const velho = { dados: completo, em: 1 };
    const { deps, cache } = montar({
      guardado: velho,
      resposta: { dados: { usd: cot(9.99), selic: taxa(14) }, semRede: false },
    });
    const estado = await carregarMercado(deps);
    expect(estado.situacao).toBe("atualizado");
    expect(estado.dados.usd?.valor).toBe(9.99);
    expect(estado.dados.selic?.valor).toBe(14);
    expect(estado.dados.btc?.valor).toBe(334450);
    expect(estado.faltando).toEqual(["cdi", "ipca", "eur", "btc"]);
    expect(cache.guardar).toHaveBeenCalledTimes(1);
  });
});

describe("aoMostrarGuardado", () => {
  it("mostra o cache velho antes de buscar, para a tela nao ficar vazia", async () => {
    const velho = { dados: completo, em: 1 };
    const { deps } = montar({ guardado: velho });
    const vistos: unknown[] = [];
    await carregarMercado(deps, false, (e) => vistos.push(e));
    expect(vistos).toHaveLength(1);
    expect(vistos[0]).toMatchObject({ dados: completo, em: 1 });
  });

  it("sem cache, nao chama o callback", async () => {
    const aoMostrar = vi.fn();
    await carregarMercado(montar({}).deps, false, aoMostrar);
    expect(aoMostrar).not.toHaveBeenCalled();
  });

  it("com cache fresco, nao precisa mostrar antes: o resultado ja e o cache", async () => {
    const aoMostrar = vi.fn();
    const { deps } = montar({ guardado: { dados: completo, em: AGORA - 1000 } });
    await carregarMercado(deps, false, aoMostrar);
    expect(aoMostrar).not.toHaveBeenCalled();
  });
});

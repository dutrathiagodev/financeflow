import type { MarketRepository, RespostaDeMercado } from "@/application/ports/market-repository";
import { lerCotacoes, lerSerieDoBanco } from "@/domain/market/parse";
import type { DadosDeMercado } from "@/domain/market/types";
import { buscarJson, type Fetcher, type RespostaHttp } from "./http";

// Series do Sistema Gerenciador de Series Temporais (SGS) do Banco Central.
const SERIES = { selic: 432, cdi: 4389, ipca: 13522 } as const;

export const urlDoBanco = (serie: number) =>
  `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${serie}/dados/ultimos/1?formato=json`;

export const URL_DE_COTACOES = "https://economia.awesomeapi.com.br/json/last/USD-BRL,EUR-BRL,BTC-BRL";

/**
 * Adaptador da porta MarketRepository: Banco Central (Selic, CDI, IPCA) e AwesomeAPI (dolar,
 * euro, bitcoin). As 4 chamadas rodam juntas e cada uma falha sozinha (RN14). Tudo que volta
 * passa pela validacao do dominio antes de sair daqui.
 */
export function criarRepositorioDeMercado(fetcher: Fetcher): MarketRepository {
  return {
    async buscar(): Promise<RespostaDeMercado> {
      const [selic, cdi, ipca, cambio] = await Promise.all([
        buscarJson(fetcher, urlDoBanco(SERIES.selic)),
        buscarJson(fetcher, urlDoBanco(SERIES.cdi)),
        buscarJson(fetcher, urlDoBanco(SERIES.ipca)),
        buscarJson(fetcher, URL_DE_COTACOES),
      ]);

      const dados: DadosDeMercado = {};
      const taxas = { selic, cdi, ipca } satisfies Record<string, RespostaHttp>;
      for (const [chave, resposta] of Object.entries(taxas) as [keyof typeof taxas, RespostaHttp][]) {
        if (resposta.tipo !== "ok") continue;
        const lida = lerSerieDoBanco(resposta.json);
        if (lida.ok) dados[chave] = lida.valor;
      }
      if (cambio.tipo === "ok") Object.assign(dados, lerCotacoes(cambio.json));

      const semRede = [selic, cdi, ipca, cambio].every((r) => r.tipo === "rede");
      return { dados, semRede };
    },
  };
}

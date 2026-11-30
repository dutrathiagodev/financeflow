import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { EstadoDoMercado } from "@/application/market/carregar-mercado";
import type { DadosDeMercado } from "@/domain/market/types";
import { MarketCell } from "./market-cell";
import { MarketPanel } from "./market-panel";

const html = (el: React.ReactElement) => renderToStaticMarkup(el).replaceAll("\u00a0", " ");
const nada = () => {};

const dados: DadosDeMercado = {
  selic: { valor: 13.75, data: "2026-11-26" },
  cdi: { valor: 13.65, data: "2026-11-26" },
  ipca: { valor: 4.63, data: "2026-10-01" },
  usd: { valor: 5.5582, variacao: -1.647408 },
  eur: { valor: 6.0774, variacao: 1.2 },
  btc: { valor: 334450, variacao: null },
};

const EM = new Date(2026, 10, 28, 22, 54).getTime();

const estado = (parcial: Partial<EstadoDoMercado> = {}): EstadoDoMercado => ({
  situacao: "atualizado",
  dados,
  em: EM,
  faltando: [],
  ...parcial,
});

describe("MarketPanel: valores", () => {
  const out = html(<MarketPanel estado={estado()} carregando={false} onAtualizar={nada} />);

  it("mostra os 6 indicadores formatados", () => {
    expect(out).toContain("Selic (meta)");
    expect(out).toContain("13,75%");
    expect(out).toContain("13,65%");
    expect(out).toContain("4,63%");
    expect(out).toContain("R$ 5,56");
    expect(out).toContain("R$ 6,08");
    expect(out).toContain("R$ 334.450");
    expect(out).not.toContain("334.450,00");
  });

  it("explica cada taxa (ao ano, em 12 meses)", () => {
    expect(out).toContain("ao ano");
    expect(out).toContain("em 12 meses");
  });

  it("variacao do dia tem sinal e cor de alta ou queda", () => {
    expect(out).toContain("\u22121,65% hoje");
    expect(out).toContain("+1,20% hoje");
    expect(out).toContain("text-despesa");
    expect(out).toContain("text-receita");
  });

  it("cita as fontes", () => {
    expect(out).toContain("Banco Central");
    expect(out).toContain("AwesomeAPI");
  });
});

describe("MarketPanel: estados (RF22)", () => {
  it("carregando: mostra Atualizando e desabilita o botao", () => {
    const out = html(<MarketPanel estado={null} carregando onAtualizar={nada} />);
    expect(out).toContain("Atualizando…");
    expect(out).toMatch(/<button[^>]*disabled=""[^>]*>(?:<span[^>]*><\/span>)?Atualizar<\/button>/);
  });

  it("atualizado: mostra a data e hora e deixa o botao ativo", () => {
    const out = html(<MarketPanel estado={estado()} carregando={false} onAtualizar={nada} />);
    expect(out).toContain("Atualizado em 28/11 22:54");
    expect(out).not.toContain('disabled=""');
    expect(out).not.toContain('role="alert"');
  });

  it("antes de qualquer leitura, mostra tracos e nenhum aviso", () => {
    const out = html(<MarketPanel estado={null} carregando={false} onAtualizar={nada} />);
    expect(out.match(/—/g)).toHaveLength(6);
    expect(out).not.toContain('role="alert"');
  });

  it("sem internet com valor guardado: mostra o ultimo valor e a data dele", () => {
    const out = html(
      <MarketPanel estado={estado({ situacao: "sem-internet" })} carregando={false} onAtualizar={nada} />,
    );
    expect(out).toContain("Sem internet. Mostrando os últimos valores guardados, de 28/11 22:54.");
    expect(out).toContain("13,75%");
    expect(out).not.toContain("Atualizado em");
  });

  it("sem internet e sem nada guardado: so o aviso, com tracos", () => {
    const out = html(
      <MarketPanel
        estado={estado({ situacao: "sem-internet", dados: {}, em: null, faltando: ["selic"] })}
        carregando={false}
        onAtualizar={nada}
      />,
    );
    expect(out).toContain("Sem internet. Conecte-se e toque em Atualizar");
    expect(out.match(/—/g)).toHaveLength(6);
  });

  it("erro com valor guardado mantem o valor e avisa", () => {
    const out = html(
      <MarketPanel estado={estado({ situacao: "erro" })} carregando={false} onAtualizar={nada} />,
    );
    expect(out).toContain("Não foi possível atualizar agora. Mostrando os últimos valores guardados, de 28/11 22:54.");
    expect(out).toContain("13,75%");
  });

  it("erro sem nada guardado: aviso e tracos", () => {
    const out = html(
      <MarketPanel
        estado={estado({ situacao: "erro", dados: {}, em: null })}
        carregando={false}
        onAtualizar={nada}
      />,
    );
    expect(out).toContain("Não foi possível carregar o mercado. Toque em Atualizar para tentar de novo.");
  });

  it("resposta parcial: mostra o que veio e avisa do resto", () => {
    const semDolar: DadosDeMercado = { ...dados, usd: undefined };
    const out = html(
      <MarketPanel
        estado={estado({ dados: semDolar, faltando: ["usd"] })}
        carregando={false}
        onAtualizar={nada}
      />,
    );
    expect(out).toContain("Alguns indicadores não carregaram. Mostrando o que foi possível.");
    expect(out).toContain("13,75%");
    expect(out.match(/—/g)).toHaveLength(1);
  });

  it("enquanto carrega nao mostra aviso de erro antigo", () => {
    const out = html(<MarketPanel estado={estado({ situacao: "erro" })} carregando onAtualizar={nada} />);
    expect(out).not.toContain('role="alert"');
  });
});

describe("MarketCell", () => {
  it("sem apoio nao desenha a linha de apoio", () => {
    const out = html(<MarketCell rotulo="Dólar" valor="R$ 5,00" />);
    expect(out).not.toContain("<em");
  });
});

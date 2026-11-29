import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Investimento } from "@/domain/account/types";
import type { DadosDeMercado } from "@/domain/market/types";
import { estimarRendimentos, totaisDoRendimento } from "@/domain/market/yield";
import { YieldPanel } from "./yield-panel";
import { YieldRow } from "./yield-row";

const html = (el: React.ReactElement) => renderToStaticMarkup(el).replaceAll("\u00a0", " ");

const aporte: Investimento = {
  id: "a",
  nome: "Tesouro Selic",
  categoria: "Renda fixa",
  operacao: "aporte",
  valor: 1000,
  data: "2025-11-28",
  idx: "cdi",
  pct: 100,
};
const dados: DadosDeMercado = { cdi: { valor: 13.65, data: "2026-11-26" } };

function painel(lista: Investimento[], mercado: DadosDeMercado = dados) {
  const itens = estimarRendimentos(lista, mercado, "2026-11-28");
  return html(<YieldPanel itens={itens} totais={totaisDoRendimento(itens)} />);
}

describe("YieldPanel (RF23, RN13)", () => {
  it("1.000 a 100% do CDI por 12 meses mostra 1.136,50 e +136,50 · 13,65%", () => {
    const out = painel([aporte]);
    expect(out).toContain("Tesouro Selic");
    expect(out).toContain("100% do CDI");
    expect(out).toContain("R$ 1.136,50");
    expect(out).toContain("+ R$ 136,50 · 13,65%");
  });

  it("aporte de hoje mostra o proprio valor e rendimento zero", () => {
    const out = painel([{ ...aporte, data: "2026-11-28" }]);
    expect(out).toContain("R$ 1.000,00");
    expect(out).toContain("R$ 0,00 · 0,00%");
  });

  it("aviso sobre as limitacoes e a etiqueta de estimativa ficam sempre visiveis", () => {
    for (const out of [painel([aporte]), painel([])]) {
      expect(out).toContain("estimativa");
      expect(out).toContain("sem imposto nem taxas");
      expect(out).toContain("O valor real no seu banco ou corretora pode ser diferente.");
    }
  });

  it("tem o total na ultima linha", () => {
    const out = painel([aporte, { ...aporte, id: "b", nome: "CDB", idx: null, valor: 500 }]);
    expect(out).toContain("Total");
    expect(out).toContain("R$ 1.500,00");
    // Total estimado soma so quem tem indice (R$ 1.136,50); o CDB sem indice aparece como traco.
    expect(out).toContain("R$ 1.136,50");
    expect(out).not.toContain("R$ 1.636,50");
    expect(out).toMatch(/CDB[\s\S]*?sem índice[\s\S]*?R\$ 500,00[\s\S]*?Valor estimado: <\/span>—/);
  });

  it("sem investimentos mostra estado vazio", () => {
    const out = painel([]);
    expect(out).toContain("Nenhum investimento ainda.");
    expect(out).toContain("Registre um aporte para acompanhar o rendimento.");
  });

  it("sem a taxa do indice: tracos e pede para carregar o mercado", () => {
    const out = painel([aporte], {});
    expect(out).toContain("Carregue o mercado para ver o rendimento.");
    expect(out).not.toContain("1.136,50");
    expect(out).toContain("—");
    expect(out).toContain("R$ 1.000,00");
  });

  it("sem indice: etiqueta 'sem índice' e rendimento em traco", () => {
    const out = painel([{ ...aporte, idx: null }]);
    expect(out).toContain("sem índice");
    expect(out).not.toContain("Carregue o mercado");
  });
});

describe("YieldRow", () => {
  it("rendimento negativo usa o sinal de menos e a cor de despesa", () => {
    const [r] = estimarRendimentos([aporte], dados, "2026-11-28");
    const out = html(
      <ul>
        <YieldRow rendimento={{ ...r, rendimento: -10, percentual: -1 }} />
      </ul>,
    );
    expect(out).toContain("\u2212 R$ 10,00");
    expect(out).toContain("text-despesa");
  });
});

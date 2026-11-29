import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { Investimento } from "@/domain/account/types";
import { InvestmentForm } from "./investment-form";
import { InvestmentItem } from "./investment-item";
import { InvestmentList } from "./investment-list";
import { InvestmentSummary } from "./investment-summary";

const html = (el: React.ReactElement) => renderToStaticMarkup(el).replaceAll("\u00a0", " ");

const aporte: Investimento = {
  id: "a",
  nome: "Tesouro Selic",
  categoria: "Reserva de emergência",
  operacao: "aporte",
  valor: 200,
  data: "2026-11-12",
  idx: "selic",
  pct: 100,
};
const resgate: Investimento = { ...aporte, id: "b", operacao: "resgate", valor: 80, idx: null };

describe("InvestmentSummary (RN08)", () => {
  const totais = { aportes: 1100, resgates: 80, investido: 1020 };

  it("mostra total investido, aportes e resgates em reais", () => {
    const out = html(<InvestmentSummary totais={totais} />);
    expect(out).toContain("R$ 1.020,00");
    expect(out).toContain("R$ 1.100,00");
    expect(out).toContain("R$ 80,00");
  });

  it("avisa que investir nao entra no saldo disponivel (RN07)", () => {
    expect(html(<InvestmentSummary totais={totais} />)).toContain("não entra no saldo disponível");
  });

  it("tem nome acessivel e o total em destaque", () => {
    const out = html(<InvestmentSummary totais={totais} />);
    expect(out).toContain('aria-label="Resumo dos investimentos"');
    expect(out).toContain("font-extrabold");
  });

  it("sem nada investido mostra zero", () => {
    expect(html(<InvestmentSummary totais={{ aportes: 0, resgates: 0, investido: 0 }} />)).toContain("R$ 0,00");
  });
});

describe("InvestmentItem", () => {
  it("aporte tem sinal +, nome da operacao e indice", () => {
    const out = html(<ul><InvestmentItem investimento={aporte} /></ul>);
    expect(out).toContain("Tesouro Selic");
    expect(out).toContain("+ R$ 200,00");
    expect(out).toContain("Aporte");
    expect(out).toContain("100% da Selic");
    expect(out).toContain("12/11/2026");
  });

  it("CDI usa 'do' e Selic usa 'da'", () => {
    const out = html(<ul><InvestmentItem investimento={{ ...aporte, idx: "cdi", pct: 110 }} /></ul>);
    expect(out).toContain("110% do CDI");
  });

  it("resgate tem sinal de menos e cor de investimento, sem depender so da cor", () => {
    const out = html(<ul><InvestmentItem investimento={resgate} /></ul>);
    expect(out).toContain("− R$ 80,00");
    expect(out).toContain("text-invest");
    expect(out).toContain("Resgate: ");
    expect(out).not.toContain("% do");
  });
});

describe("InvestmentList (RN07)", () => {
  it("sem investimentos mostra o estado vazio", () => {
    const out = html(<InvestmentList investimentos={[]} />);
    expect(out).toContain("Nenhum investimento ainda.");
    expect(out).not.toContain("<li");
  });

  it("uma linha por operacao, na ordem recebida", () => {
    const out = html(<InvestmentList investimentos={[aporte, resgate]} />);
    expect(out.match(/<li/g)).toHaveLength(2);
    expect(out).toContain('aria-label="Lista de aportes e resgates"');
  });
});

describe("InvestmentForm (RF12, RF13)", () => {
  const form = () => html(<InvestmentForm onRegistrar={() => null} investidoNo={() => 0} nomes={["CDB"]} />);

  it("tem os campos do card: nome, categoria, valor, data, indice e percentual", () => {
    const out = form();
    for (const texto of [
      "Nome do investimento",
      "Categoria",
      "Valor (R$)",
      "Data",
      "Rende como",
      "% do índice",
    ]) {
      expect(out).toContain(texto);
    }
  });

  it("operacao e controle segmentado com Aporte verde e Resgate azul-petroleo", () => {
    const out = form();
    expect(out).toContain("Aporte");
    expect(out).toContain("Resgate");
    expect(out).toContain("peer-checked:bg-receita-fundo");
    expect(out).toContain("peer-checked:bg-invest-fundo");
  });

  it("lista as categorias de investimento e os indices", () => {
    const out = form();
    expect(out).toContain("Reserva de emergência");
    expect(out).toContain("Renda fixa");
    expect(out).toContain("Não acompanhar");
    expect(out).toContain(">CDI<");
  });

  it("sugere os nomes ja registrados", () => {
    expect(form()).toMatch(/<datalist[^>]*><option value="CDB"/);
  });

  it("percentual comeca desligado ate escolher um indice", () => {
    expect(form()).toMatch(/<input[^>]*disabled=""[^>]*name="pct"|<input[^>]*name="pct"[^>]*disabled=""/);
  });
});

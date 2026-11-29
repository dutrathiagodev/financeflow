import { describe, expect, it } from "vitest";
import {
  formatarComSinal,
  formatarEscala,
  formatarData,
  formatarDataEHora,
  formatarMes,
  formatarPercentual,
  formatarReais,
  formatarReaisInteiros,
  formatarVariacao,
} from "./format";

const nbsp = " ";

describe("formatarReais", () => {
  it("usa virgula, ponto de milhar e R$", () => {
    expect(formatarReais(566.8)).toBe(`R$${nbsp}566,80`);
    expect(formatarReais(1234.5)).toBe(`R$${nbsp}1.234,50`);
    expect(formatarReais(0)).toBe(`R$${nbsp}0,00`);
  });

  it("negativo mostra o sinal", () => {
    expect(formatarReais(-10)).toContain("-");
  });
});

describe("formatarComSinal", () => {
  it("receita com + e despesa com menos tipografico", () => {
    expect(formatarComSinal(450, "receita")).toBe(`+ R$${nbsp}450,00`);
    expect(formatarComSinal(311.7, "despesa")).toBe(`− R$${nbsp}311,70`);
  });

  it("aporte tem + e resgate tem menos, como receita e despesa", () => {
    expect(formatarComSinal(200, "aporte")).toBe(`+ R$${nbsp}200,00`);
    expect(formatarComSinal(80, "resgate")).toBe(`− R$${nbsp}80,00`);
  });

  it("ignora o sinal do numero recebido", () => {
    expect(formatarComSinal(-5, "despesa")).toBe(`− R$${nbsp}5,00`);
  });
});

describe("formatarData", () => {
  it("troca AAAA-MM-DD por DD/MM/AAAA sem passar por Date", () => {
    expect(formatarData("2026-11-27")).toBe("27/11/2026");
    expect(formatarData("2026-01-05")).toBe("05/01/2026");
  });
});

describe("formatarMes", () => {
  it("escreve o mes por extenso com a primeira letra maiuscula", () => {
    expect(formatarMes("2026-11")).toBe("Novembro de 2026");
    expect(formatarMes("2026-03")).toBe("Março de 2026");
  });

  it("janeiro e dezembro nao escorregam de mes ou de ano", () => {
    expect(formatarMes("2026-01")).toBe("Janeiro de 2026");
    expect(formatarMes("2026-12")).toBe("Dezembro de 2026");
  });
});

describe("formatacao de mercado", () => {
  it("formatarPercentual: duas casas e virgula", () => {
    expect(formatarPercentual(13.75)).toBe("13,75%");
    expect(formatarPercentual(4.6)).toBe("4,60%");
  });

  it("formatarVariacao: sinal explicito", () => {
    expect(formatarVariacao(1.647)).toBe("+1,65%");
    expect(formatarVariacao(-1.647)).toBe("\u22121,65%");
    expect(formatarVariacao(0)).toBe("+0,00%");
  });

  it("formatarReaisInteiros: sem centavos", () => {
    expect(formatarReaisInteiros(334450).replaceAll("\u00a0", " ")).toBe("R$ 334.450");
  });

  it("formatarDataEHora: dia/mes e hora no fuso do aparelho", () => {
    expect(formatarDataEHora(new Date(2026, 10, 28, 22, 54).getTime())).toBe("28/11 22:54");
    expect(formatarDataEHora(new Date(2026, 0, 5, 7, 3).getTime())).toBe("05/01 07:03");
  });
});

describe("formatarEscala", () => {
  it.each([
    [0, "0"],
    [250, "250"],
    [999.6, "1000"],
    [1000, "1 mil"],
    [1250, "1,25 mil"],
    [1500, "1,5 mil"],
    [20000, "20 mil"],
    [500000, "500 mil"],
  ])("%f vira %s", (valor, texto) => {
    expect(formatarEscala(valor)).toBe(texto);
  });
});

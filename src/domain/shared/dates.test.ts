import { describe, expect, it } from "vitest";
import { compararDatas, diasEntre, ehDataIso, hoje, mesDe, mesmoMes } from "./dates";

describe("compararDatas", () => {
  it("ordena datas ISO", () => {
    expect(compararDatas("2026-01-01", "2026-01-02")).toBe(-1);
    expect(compararDatas("2026-12-01", "2026-02-28")).toBe(1);
    expect(compararDatas("2026-05-05", "2026-05-05")).toBe(0);
  });

  it("serve para ordenar uma lista", () => {
    expect(["2026-03-01", "2025-12-31", "2026-01-15"].sort(compararDatas)).toEqual([
      "2025-12-31",
      "2026-01-15",
      "2026-03-01",
    ]);
  });
});

describe("mesmoMes", () => {
  it("compara ano e mes", () => {
    expect(mesmoMes("2026-11-01", "2026-11-30")).toBe(true);
    expect(mesmoMes("2026-11-15", "2025-11-15")).toBe(false);
    expect(mesmoMes("2026-11-15", "2026-12-15")).toBe(false);
  });
});

describe("hoje", () => {
  it("formata no fuso local com zeros a esquerda", () => {
    expect(hoje(new Date(2026, 0, 5, 23, 59))).toBe("2026-01-05");
    expect(hoje(new Date(2026, 11, 31))).toBe("2026-12-31");
  });
});

describe("ehDataIso", () => {
  it("aceita datas reais", () => {
    expect(ehDataIso("2026-02-28")).toBe(true);
    expect(ehDataIso("2028-02-29")).toBe(true);
  });

  it.each(["2026-02-30", "2026-13-01", "2026-00-10", "26-01-01", "2026/01/01", "", "hoje"])(
    "rejeita %j",
    (texto) => {
      expect(ehDataIso(texto)).toBe(false);
    },
  );
});

describe("mesDe", () => {
  it("devolve ano e mes", () => {
    expect(mesDe("2026-11-24")).toBe("2026-11");
  });
});

describe("diasEntre", () => {
  it.each([
    ["2026-11-28", "2026-11-28", 0],
    ["2026-11-28", "2026-11-29", 1],
    ["2026-11-29", "2026-11-28", -1],
    ["2025-11-28", "2026-11-28", 365],
    ["2024-02-28", "2024-03-01", 2],
    ["2026-12-31", "2027-01-01", 1],
    ["2024-01-01", "2025-01-01", 366],
  ])("de %s a %s sao %i dias", (inicio, fim, esperado) => {
    expect(diasEntre(inicio, fim)).toBe(esperado);
  });

  it("a virada do horario de verao nao muda a conta (dia de 23 ou 25 horas)", () => {
    expect(diasEntre("2018-11-03", "2018-11-05")).toBe(2);
    expect(diasEntre("2019-02-15", "2019-02-17")).toBe(2);
  });
});
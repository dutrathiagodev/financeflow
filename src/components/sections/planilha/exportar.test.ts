// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Workbook } from "exceljs";
import { exemplo } from "@/domain/account/examples";
import { planilhaDoAno } from "@/domain/account/annual-sheet";
import type { Financas } from "@/domain/account/types";
import { exportarAno } from "./exportar";
import { linhasDaPlanilha } from "./linhas";

const conta: Financas = {
  ...exemplo,
  movimentacoes: [
    ...exemplo.movimentacoes,
    { id: "s", descricao: "Salário", valor: 3000, tipo: "receita", categoria: "Salário", data: "2026-11-05" },
    { id: "f", descricao: "=HYPERLINK(\"http://x\")", valor: 10, tipo: "despesa", categoria: "Outros", data: "2026-11-06" },
    { id: "v", descricao: "Mercado; \"grande\"", valor: 50.5, tipo: "despesa", categoria: "Alimentação", data: "2026-11-07" },
    { id: "o", descricao: "De outro ano", valor: 99, tipo: "despesa", categoria: "Lazer", data: "2025-01-02" },
  ],
};
const linhas = linhasDaPlanilha(planilhaDoAno(2026, conta.movimentacoes, conta.investimentos));

let blobs: Blob[] = [];
let nomes: string[] = [];

beforeEach(() => {
  blobs = [];
  nomes = [];
  vi.stubGlobal("URL", Object.assign(URL, {
    createObjectURL: (b: Blob) => { blobs.push(b); return "blob:teste"; },
    revokeObjectURL: () => undefined,
  }));
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function (this: HTMLAnchorElement) { nomes.push(this.download); });
});
afterEach(() => vi.restoreAllMocks());

async function texto(blob: Blob) {
  return new Promise<string>((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result)); r.readAsText(blob); });
}

describe("exportarAno: CSV", () => {
  it("baixa financeflow-ANO.csv só com o ano, com acentos (BOM) e ponto e vírgula", async () => {
    await exportarAno(2026, linhas, conta, "csv");
    expect(nomes).toEqual(["financeflow-2026.csv"]);
    const bytes = new Uint8Array(await blobs[0].arrayBuffer());
    expect([...bytes.slice(0, 3)]).toEqual([0xef, 0xbb, 0xbf]);
    const csv = await texto(blobs[0]);
    expect(csv).toContain("Descrição");
    expect(csv).toContain("Salário;3000,00") ;
    expect(csv).not.toContain("De outro ano");
  });

  it("neutraliza fórmulas e escapa separador e aspas", async () => {
    await exportarAno(2026, linhas, conta, "csv");
    const csv = await texto(blobs[0]);
    expect(csv).toContain("'=HYPERLINK");
    expect(csv).toContain('"Mercado; ""grande"""');
  });
});

describe("exportarAno: copiar", () => {
  it("copia o texto separado por tabulação para a área de transferência", async () => {
    const writeText = vi.fn(async () => undefined);
    vi.stubGlobal("navigator", { clipboard: { writeText } });
    await exportarAno(2026, linhas, conta, "copiar");
    expect(writeText).toHaveBeenCalledTimes(1);
    const copiado = (writeText.mock.calls[0] as unknown as [string])[0];
    expect(copiado.split("\r\n")[0]).toBe("Data\tDescrição\tTipo\tCategoria\tValor\tPagamento\tCartão\tParcela");
    expect(copiado).toContain("Salário\treceita");
    expect(blobs).toHaveLength(0);
  });
});

describe("exportarAno: xlsx (RN15)", () => {
  async function abrir() {
    await exportarAno(2026, linhas, conta, "xlsx");
    expect(nomes).toEqual(["financeflow-2026.xlsx"]);
    const livro = new Workbook();
    await livro.xlsx.load(await blobs[0].arrayBuffer());
    return livro;
  }

  it("tem as 4 abas pedidas", async () => {
    const livro = await abrir();
    expect(livro.worksheets.map((a) => a.name)).toEqual(["Lançamentos", "Planilha do ano", "Cartões", "Investimentos"]);
    expect(livro.getWorksheet("Cartões")?.rowCount).toBe(conta.cartoes.length + 1);
    expect(livro.getWorksheet("Lançamentos")?.rowCount).toBe(conta.movimentacoes.length + 1);
  });

  it("cada valor da planilha do ano é fórmula ligada às abas Lançamentos e Investimentos", async () => {
    const aba = (await abrir()).getWorksheet("Planilha do ano")!;
    const formulas: string[] = [];
    aba.eachRow((linha, n) => {
      if (n === 1) return;
      for (let c = 2; c <= 14; c++) {
        const v = linha.getCell(c).value as { formula?: string } | null;
        if (v && typeof v === "object") formulas.push(v.formula ?? "");
      }
    });
    expect(formulas.length).toBeGreaterThan(100);
    expect(formulas.every((f) => f.length > 0)).toBe(true);
    expect(formulas.some((f) => f.includes("'Lançamentos'!"))).toBe(true);
    expect(formulas.some((f) => f.includes("'Investimentos'!"))).toBe(true);
  });
});

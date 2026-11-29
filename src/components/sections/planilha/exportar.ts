import writeExcelFile, { type SheetData } from "write-excel-file/browser";
import { mesesDaPlanilha } from "@/content/planilha";
import type { LinhaExibida } from "./linhas";

export async function exportarAno(ano: number, linhas: LinhaExibida[]) {
  const tabela: SheetData = [
    ["Categoria (R$)", ...mesesDaPlanilha, "Total"].map(value => ({ value, fontWeight: "bold" })),
  ];
  for (const linha of linhas) {
    if ("secao" in linha) tabela.push([{ value: linha.secao, fontWeight: "bold" }]);
    else tabela.push([{ value: linha.dados.titulo }, ...[...linha.dados.meses, linha.dados.total].map(value =>
      value === null ? null : { value, format: "#,##0.00;[Red]-#,##0.00;0.00" })]);
  }
  await writeExcelFile(tabela, { sheet: String(ano), stickyRowsCount: 1, stickyColumnsCount: 1,
    columns: [{ width: 38 }, ...Array.from({ length: 13 }, () => ({ width: 15 }))] }).toFile(`FinanceFlow-${ano}.xlsx`);
}

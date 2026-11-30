import type { Financas } from "@/domain/account/types";
import { mesesDaPlanilha } from "@/content/planilha";
import type { LinhaExibida } from "./linhas";

export type Formato = "xlsx" | "csv" | "copiar";
function baixar(blob: Blob, nome: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = nome;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

export async function exportarAno(ano: number, linhas: LinhaExibida[], conta: Financas, formato: Formato) {
  const cabecalho = ["Data", "Descrição", "Tipo", "Categoria", "Valor", "Pagamento", "Cartão", "Parcela"];
  const cartoes = new Map(conta.cartoes.map(c => [c.id, c.nome]));
  const dados = conta.movimentacoes.map(m => [m.data, m.descricao, m.tipo, m.categoria, m.valor,
    m.pagamento ?? "avista", cartoes.get(m.cartaoId ?? "") ?? "", m.parcela ? m.parcela.atual + "/" + m.parcela.total : ""]);
  if (formato !== "xlsx") {
    const sep = formato === "csv" ? ";" : "\t";
    const registros = dados.filter(r => Number(String(r[0]).slice(0,4)) === ano);
    const texto = [cabecalho, ...registros].map(r => r.map(v => {
      let s = typeof v === "number" ? v.toFixed(2).replace(".", ",") : v;
      if (/^\s*[=+@-]/.test(s)) s = "'" + s;
      return s.includes(sep) || /["\r\n]/.test(s) ? '"' + s.replaceAll('"','""') + '"' : s;
    }).join(sep)).join("\r\n");
    if (formato === "copiar") await navigator.clipboard.writeText(texto);
    else baixar(new Blob(["\uFEFF",texto], {type:"text/csv;charset=utf-8"}), "financeflow-"+ano+".csv");
    return;
  }
  const { Workbook } = await import("exceljs");
  const livro = new Workbook();
  livro.calcProperties.fullCalcOnLoad = true;
  const lanc = livro.addWorksheet("Lançamentos");
  const anual = livro.addWorksheet("Planilha do ano");
  const cards = livro.addWorksheet("Cartões");
  const inv = livro.addWorksheet("Investimentos");
  lanc.addRow(cabecalho);
  for (const [data,...resto] of dados) lanc.addRow([new Date(data+"T00:00:00Z"),...resto]);
  cards.addRow(["Nome","Limite","Dia de fechamento","Dia de vencimento","Cor"]);
  for (const c of conta.cartoes) cards.addRow([c.nome,c.limite,c.fechamentoDia,c.vencimentoDia,c.cor]);
  inv.addRow(["Data","Nome","Operação","Categoria","Valor","Índice","Percentual"]);
  for (const i of conta.investimentos) inv.addRow([new Date(i.data+"T00:00:00Z"),i.nome,i.operacao,i.categoria,i.valor,i.idx,i.pct]);
  for (const sheet of [lanc,inv]) sheet.getColumn(1).numFmt = "dd/mm/yyyy";
  anual.addRow(["Categoria ("+ano+")", ...mesesDaPlanilha, "Total"]);
  const fim = linhas.findIndex(l => "estilo" in l && l.estilo === "fim") + 2;
  let inicio = 0;
  const subtotais: number[] = [];
  for (const linha of linhas) {
    if ("secao" in linha) {
      inicio = anual.addRow([linha.secao]).number + 1;
      continue;
    }
    const row = anual.addRow([linha.dados.titulo]);
    const n = row.number;
    if (linha.estilo === "subtotal") subtotais.push(n);
    linha.dados.meses.forEach((result,i) => {
      const col = String.fromCharCode(66+i);
      const mes = `DATE(${ano},${i+1},1)`;
      const proximo = `DATE(${ano},${i+2},1)`;
      function soma(aba: string, tipo: string, anterior = false, categoria = false) {
        const ref = "'"+aba+"'!";
        const periodo = anterior ? `"<"&${mes}` : `">="&${mes},${ref}A:A,"<"&${proximo}`;
        const criterio = categoria ? `,${ref}D:D,$A${n}` : "";
        return `SUMIFS(${ref}E:E,${ref}C:C,"${tipo}",${ref}A:A,${periodo}${criterio})`;
      }
      let formula: string;
      switch (linha.estilo) {
        case "anterior": formula = i ? String.fromCharCode(65+i)+fim : soma("Lançamentos","receita",true)+"-"+soma("Lançamentos","despesa",true); break;
        case "receita": case "despesa": formula = (linha.estilo === "despesa" ? "-" : "")+soma("Lançamentos",linha.estilo,false,true); break;
        case "subtotal": formula = `SUM(${col}${inicio}:${col}${n-1})`; break;
        case "sobra": formula = subtotais.map(r => col+r).join("+"); break;
        case "fim": formula = col+"2+"+col+(n-1); break;
        case "investimento": formula = soma("Investimentos","aporte")+"-"+soma("Investimentos","resgate"); break;
      }
      row.getCell(i+2).value = {formula,result};
    });
    if (linha.dados.total !== null) row.getCell(14).value = {
      formula: linha.estilo === "fim" ? "M"+n : `SUM(B${n}:M${n})`, result: linha.dados.total,
    };
  }
  for (const sheet of livro.worksheets) {
    sheet.getRow(1).font = {bold:true};
    sheet.columns.forEach(col => { col.width = col.number === 1 && sheet === anual ? 40 : 18; });
  }
  const buffer = await livro.xlsx.writeBuffer();
  baixar(new Blob([new Uint8Array(buffer)], {type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}),"financeflow-"+ano+".xlsx");
}

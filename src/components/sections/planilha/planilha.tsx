"use client";

import { useMemo, useState } from "react";
import { useAccount } from "@/application/hooks/use-account";
import { useToday } from "@/application/hooks/use-today";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Select } from "@/components/ui/field";
import { mesesDaPlanilha } from "@/content/planilha";
import { planilhaDoAno } from "@/domain/account/annual-sheet";
import { linhasDaPlanilha } from "./linhas";

const numero = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function valor(v: number | null, sinal: boolean) {
  if (v === null || v === 0) return "—";
  return (sinal && v > 0 ? "+" : "") + numero.format(v);
}

export function Planilha() {
  const { conta } = useAccount();
  const hoje = useToday();
  const [escolha, setEscolha] = useState<number | null>(null);
  const ano = escolha ?? Number(hoje.slice(0, 4));
  const mesAtual = ano === Number(hoje.slice(0, 4)) ? Number(hoje.slice(5, 7)) - 1 : -1;
  const linhas = useMemo(() => linhasDaPlanilha(planilhaDoAno(ano, conta.movimentacoes, conta.investimentos)),
    [ano, conta.movimentacoes, conta.investimentos]);
  const [exportando, setExportando] = useState(false);
  const [erro, setErro] = useState(false);

  const [formato, setFormato] = useState<import("./exportar").Formato>("xlsx");
  const [aviso, setAviso] = useState("");

  async function baixar() {
    setAviso("");
    setExportando(true);
    setErro(false);
    try { await (await import("./exportar")).exportarAno(ano, linhas, conta, formato); if (formato === "copiar") setAviso("Lançamentos copiados."); }
    catch { setErro(true); }
    finally { setExportando(false); }
  }

  if (!hoje) return null;
  return <section className="mx-auto min-w-0 max-w-[1360px] px-4 py-5 lg:px-8">
    <div className="min-w-0 rounded-base border border-regua-forte bg-painel p-3 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <IconButton aria-label="Ano anterior" disabled={ano <= 1} onClick={() => setEscolha(ano - 1)}>‹</IconButton>
          <h2 aria-live="polite" className="min-w-16 text-center font-display text-xl font-bold">{ano}</h2>
          <IconButton aria-label="Próximo ano" disabled={ano >= 9999} onClick={() => setEscolha(ano + 1)}>›</IconButton>
        </div>
        <div className="flex flex-wrap items-center gap-2"><Select className="w-auto" aria-label="Formato de exportação" value={formato} onChange={e => setFormato(e.target.value as typeof formato)}>
          <option value="xlsx">Excel (.xlsx)</option><option value="csv">CSV</option><option value="copiar">Copiar lançamentos</option>
        </Select><Button variant="outline" disabled={exportando} onClick={baixar}>{exportando ? <><span className="ff-girar" aria-hidden="true" /> Exportando…</> : "Exportar"}</Button></div>
      </div>
      <p role="status">{aviso}</p>
      {erro && <p role="alert">A exportação falhou. Tente novamente.</p>}
      <div className="planilha-rolagem" tabIndex={0} role="region" aria-label="Planilha anual rolável">
        <table className="planilha-tabela">
          <caption className="sr-only">Planilha de {ano}, valores em reais</caption>
          <thead><tr><th scope="col">Categoria (R$)</th>{mesesDaPlanilha.map((mes,i) =>
            <th scope="col" key={mes} data-atual={i === mesAtual || undefined}>{mes}</th>)}<th scope="col">Total</th></tr></thead>
          <tbody>{linhas.map((linha, i) => "secao" in linha ?
            <tr key={i} data-estilo="secao"><th colSpan={14}>{linha.secao}</th></tr> :
            <tr key={i} data-estilo={linha.estilo}><th scope="row">{linha.dados.titulo}</th>
              {[...linha.dados.meses, linha.dados.total].map((v, j) =>
                <td key={j} data-atual={j === mesAtual || undefined} data-negativo={v !== null && v < 0 || undefined}>
                  {valor(v, linha.estilo === "receita" || linha.estilo === "subtotal")}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-muted">Valores em reais. A coluna destacada indica o mês atual. Parcelas agendadas aparecem no mês da sua data.</p>
    </div>
  </section>;
}

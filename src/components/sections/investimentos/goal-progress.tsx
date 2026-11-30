import { IconButton } from "@/components/ui/icon-button";
import { ProgressBar } from "@/components/ui/progress-bar";
import { meta as textos } from "@/content/investimentos";
import type { CategoriaDeInvestimento, ProgressoDaMeta } from "@/domain/account/types";
import { formatarReais } from "@/lib/format";

type GoalProgressProps = {
  progresso: ProgressoDaMeta;
  onRemover: (categoria: CategoriaDeInvestimento) => void;
};

/** Uma meta: titulo, barra e o texto "R$ 1.200,00 de R$ 3.000,00 · 40%" (RN09). */
export function GoalProgress({ progresso: p, onRemover }: GoalProgressProps) {
  const titulo = textos.tituloDaMeta(p.categoria);
  return (
    <li className="border-t border-regua-forte pt-4 first:border-t-0 first:pt-0">
      <div className="flex items-center justify-between gap-3">
        <b className="min-w-0 truncate">{titulo}</b>
        <div className="flex items-center gap-2">
          <b>{p.pct}%</b>
          <IconButton
            aria-label={textos.remover(p.categoria)}
            className="size-11"
            onClick={() => onRemover(p.categoria)}
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="size-4 fill-none stroke-current" strokeWidth="1.9">
              <path d="M18 6 6 18" />
              <path d="m6 6 12 12" />
            </svg>
          </IconButton>
        </div>
      </div>
      <ProgressBar value={p.pct} label={titulo} className="my-2.5" />
      <small className="block text-[0.875rem] font-semibold text-invest">
        {textos.progresso(formatarReais(p.investido), formatarReais(p.meta), p.pct)}
      </small>
      <small className="mt-0.5 block text-[0.875rem] text-muted">
        {p.atingida ? textos.atingida : textos.falta(formatarReais(p.falta))}
      </small>
    </li>
  );
}

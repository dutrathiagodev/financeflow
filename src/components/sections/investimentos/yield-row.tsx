import { Tag } from "@/components/ui/tag";
import { rendimento as textos } from "@/content/rendimento";
import type { RendimentoEstimado } from "@/domain/market/yield";
import { formatarComSinal, formatarPercentual, formatarReais } from "@/lib/format";
import { cn } from "@/lib/utils";

export const COLUNAS_DO_RENDIMENTO =
  "grid-cols-[minmax(0,1fr)_auto] lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)]";

/** "+ R$ 136,50" / "− R$ 10,00" / "R$ 0,00": sinal explicito, para nao depender so da cor. */
export function textoDoRendimento(valor: number): string {
  if (valor === 0) return formatarReais(0);
  return formatarComSinal(valor, valor > 0 ? "aporte" : "resgate");
}

const corDoRendimento = (valor: number | null) =>
  valor !== null && valor > 0 ? "text-receita" : valor !== null && valor < 0 ? "text-despesa" : "";

type YieldRowProps = {
  rendimento: RendimentoEstimado;
};

/**
 * Uma linha do quadro de rendimento (RF23): investimento, investido, valor estimado e rendimento.
 * Sem indice ou sem taxa carregada, o que nao da para calcular aparece como traco.
 */
export function YieldRow({ rendimento: r }: YieldRowProps) {
  const etiqueta = r.idx ? textos.indice[r.idx](r.pct) : textos.semIndice;
  const mostraRendimento = r.rendimento !== null;

  return (
    <li
      className={cn(
        "grid items-center gap-x-4 border-b border-regua px-1 py-2 text-[0.93rem] hover:bg-hover",
        COLUNAS_DO_RENDIMENTO,
      )}
    >
      <div className="flex min-w-0 items-center gap-2.5">
        <span aria-hidden="true" className="size-2.5 flex-none rounded-full bg-invest" />
        <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-0.5">
          <strong className="min-w-0 break-words font-semibold">{r.nome}</strong>
          <Tag>{etiqueta}</Tag>
        </div>
      </div>

      <span className="numero hidden text-right lg:block">{formatarReais(r.investido)}</span>
      <span className="numero text-right font-bold whitespace-nowrap lg:font-normal">
        <span className="sr-only">{textos.colunas.estimado}: </span>
        {r.estimado === null ? textos.semValor : formatarReais(r.estimado)}
      </span>
      <span
        className={cn(
          "numero hidden text-right font-semibold whitespace-nowrap lg:block",
          corDoRendimento(r.rendimento),
        )}
      >
        {mostraRendimento && r.rendimento !== null
          ? `${textoDoRendimento(r.rendimento)}${r.percentual !== null ? ` · ${formatarPercentual(r.percentual)}` : ""}`
          : textos.semValor}
      </span>

      {/* Celular: investido e rendimento descem para uma linha de apoio. */}
      <p className="col-span-2 pb-0.5 pl-5 text-[0.875rem] text-muted lg:hidden">
        {textos.colunas.investido} {formatarReais(r.investido)}
        {" · "}
        {textos.colunas.rendimento}{" "}
        <span className={cn("font-semibold", corDoRendimento(r.rendimento))}>
          {r.rendimento === null
            ? textos.semValor
            : `${textoDoRendimento(r.rendimento)}${r.percentual !== null ? ` · ${formatarPercentual(r.percentual)}` : ""}`}
        </span>
      </p>
    </li>
  );
}

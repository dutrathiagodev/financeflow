import { divisao as textos } from "@/content/investimentos";
import type { CategoriaDeInvestimento, DivisaoPorCategoria } from "@/domain/account/types";
import { formatarReais } from "@/lib/format";

type CategorySplitProps = {
  /** Da maior para a menor fatia. Lista vazia nao desenha nada. */
  divisao: readonly DivisaoPorCategoria[];
};

// So apresentacao: a cor de cada categoria. O texto da legenda repete valor e %, entao a cor
// nunca e a unica informacao.
const COR: Record<CategoriaDeInvestimento, string> = {
  "Reserva de emergência": "bg-invest",
  "Renda fixa": "bg-receita",
  "Renda variável": "bg-coral",
  Fundos: "bg-folha",
  Outros: "bg-muted",
};

/** Barra empilhada e legenda com valor e % de cada categoria (RF14). */
export function CategorySplit({ divisao }: CategorySplitProps) {
  if (divisao.length === 0) return <p className="text-[0.9rem] text-muted">{textos.vazio}</p>;

  return (
    <div>
      <div
        role="img"
        aria-label={textos.rotulo}
        className="flex h-2 overflow-hidden rounded-full bg-invest-suave"
      >
        {divisao.map((d) => (
          <i key={d.categoria} className={COR[d.categoria]} style={{ flex: d.valor }} />
        ))}
      </div>
      <ul className="mt-3 grid gap-1.5 text-[0.88rem]">
        {divisao.map((d) => (
          <li key={d.categoria} className="flex items-center gap-2">
            <span aria-hidden="true" className={`size-2.5 flex-none rounded-full ${COR[d.categoria]}`} />
            <span className="sr-only">{textos.fatia(d.categoria, formatarReais(d.valor), d.pct)}</span>
            <span aria-hidden="true" className="min-w-0 flex-1 truncate">
              {d.categoria}
            </span>
            <span aria-hidden="true" className="font-semibold tabular-nums">
              {formatarReais(d.valor)} · {d.pct}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

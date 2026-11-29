import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

type MarketCellProps = {
  rotulo: string;
  /** Valor ja formatado, ou o traco quando ainda nao ha dado. */
  valor: ReactNode;
  /** Linha de apoio: "ao ano", "em 12 meses" ou a variacao do dia. */
  apoio?: ReactNode;
  /** Cor do apoio quando e uma variacao: alta (receita) ou queda (despesa). */
  tom?: "alta" | "queda";
};

/** Um indicador do painel: rotulo pequeno, valor em destaque e apoio. Sem regra de negocio. */
export function MarketCell({ rotulo, valor, apoio, tom }: MarketCellProps) {
  return (
    <div className="min-w-0">
      <small className="block text-[0.875rem] text-muted">{rotulo}</small>
      <b className="block font-display text-[1.25rem] font-bold tracking-[-0.01em] tabular-nums">{valor}</b>
      {apoio ? (
        <em
          className={cn(
            "block text-[0.875rem] not-italic text-muted",
            tom === "alta" && "font-semibold text-receita",
            tom === "queda" && "font-semibold text-despesa",
          )}
        >
          {apoio}
        </em>
      ) : null}
    </div>
  );
}

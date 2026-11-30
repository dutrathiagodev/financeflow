import { cn } from "@/lib/utils";

type ProgressBarProps = {
  /** De 0 a 100. Fora disso, e cortado. */
  value: number;
  /** Nome acessivel da barra (ex.: "Meta: Reserva de emergência"). */
  label: string;
  className?: string;
};

/** Trilho fino com preenchimento na cor de investimento (PRD secao 7). Nao tem texto de negocio. */
export function ProgressBar({ value, label, className }: ProgressBarProps) {
  const pct = Math.min(100, Math.max(0, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn("h-2 overflow-hidden rounded-full bg-invest-suave", className)}
    >
      <i className="ff-barra block h-full bg-invest" style={{ width: `${pct}%` }} />
    </div>
  );
}

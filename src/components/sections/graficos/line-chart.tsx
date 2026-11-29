"use client";

import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useElementWidth } from "@/components/ui/use-element-width";
import { indiceMaisProximo, montarGrafico } from "@/domain/market/chart-geometry";
import { cn } from "@/lib/utils";

/** Cor so nos dados (PRD secao 7): cada serie usa um token, nunca um valor solto. */
const COR = {
  receita: "var(--color-receita)",
  despesa: "var(--color-despesa)",
  invest: "var(--color-invest)",
} as const;

export type SerieDoGrafico = {
  nome: string;
  cor: keyof typeof COR;
  valores: readonly number[];
  /** Tracejada: a cor nao e o unico sinal que separa uma serie da outra. */
  tracejada?: boolean;
};

export type MesRotulado = {
  chave: string;
  /** "Nov" */
  curto: string;
  /** "Novembro de 2026" */
  completo: string;
};

type LineChartProps = {
  meses: readonly MesRotulado[];
  series: readonly SerieDoGrafico[];
  /** Nome do grafico para quem usa leitor de tela. */
  rotulo: string;
  /** Legenda da tabela escondida (os mesmos dados do desenho). */
  legendaDaTabela: string;
  colunaDoMes: string;
  dicaDeTeclado: string;
  formatarValor: (valor: number) => string;
  formatarEscala: (valor: number) => string;
  /** Mostra a legenda com o nome de cada linha (util com mais de uma serie). */
  legenda?: boolean;
};

const ALTURA = 250;
const LARGURA_INICIAL = 720;
const LARGURA_MINIMA = 280;

/**
 * Grafico de linha em SVG proprio (PRD secao 7): linha suave, area em degrade leve, divisorias
 * pontilhadas por mes, circulo no ultimo ponto e dica com os valores ao passar o mouse ou tocar.
 * Teclado: Tab foca o grafico, setas andam de mes em mes, Home/End vao as pontas, Esc fecha a dica.
 * O desenho e escondido de leitores de tela; eles leem a tabela com os mesmos dados.
 */
export function LineChart({
  meses,
  series,
  rotulo,
  legendaDaTabela,
  colunaDoMes,
  dicaDeTeclado,
  formatarValor,
  formatarEscala,
  legenda = false,
}: LineChartProps) {
  const prefixo = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const caixa = useRef<HTMLDivElement>(null);
  const largura = Math.max(useElementWidth(caixa, LARGURA_INICIAL), LARGURA_MINIMA);
  const [marcado, setMarcado] = useState<number | null>(null);

  const geo = useMemo(
    () => montarGrafico(series.map((s) => s.valores), largura, ALTURA),
    [series, largura],
  );
  const total = meses.length;
  // O periodo pode encolher (12 -> 3 meses) com um mes marcado que deixou de existir.
  const ativo = marcado !== null && marcado < total ? marcado : null;

  // Toque fora do grafico fecha a dica (no mouse ela some ao sair; no teclado, ao perder o foco).
  useEffect(() => {
    if (ativo === null) return;
    function aoTocarFora(evento: globalThis.PointerEvent) {
      if (!caixa.current?.contains(evento.target as Node)) setMarcado(null);
    }
    document.addEventListener("pointerdown", aoTocarFora);
    return () => document.removeEventListener("pointerdown", aoTocarFora);
  }, [ativo]);

  function marcarPelaPosicao(evento: PointerEvent<HTMLDivElement>) {
    const retangulo = evento.currentTarget.getBoundingClientRect();
    const indice = indiceMaisProximo(geo.xs, evento.clientX - retangulo.left);
    if (indice >= 0) setMarcado(indice);
  }

  function aoTeclar(evento: KeyboardEvent<HTMLDivElement>) {
    if (total === 0) return;
    const ultimo = total - 1;
    const atual = ativo ?? ultimo;
    let proximo: number | null | undefined;
    if (evento.key === "ArrowLeft") proximo = ativo === null ? ultimo : Math.max(0, atual - 1);
    else if (evento.key === "ArrowRight") proximo = ativo === null ? ultimo : Math.min(ultimo, atual + 1);
    else if (evento.key === "Home") proximo = 0;
    else if (evento.key === "End") proximo = ultimo;
    else if (evento.key === "Escape") proximo = null;
    if (proximo === undefined) return;
    evento.preventDefault();
    setMarcado(proximo);
  }

  const { margens, grade, yBase } = geo;
  const lado = ativo === null ? 0 : (geo.xs[ativo] / largura) * 100;
  const mesAtivo = ativo === null ? null : meses[ativo];

  return (
    <div>
      {legenda ? (
        <ul className="mb-1 flex flex-wrap gap-x-4 gap-y-1 text-[0.875rem] font-medium text-muted">
          {series.map((s) => (
            <li key={s.nome} className="flex items-center gap-1.5">
              <svg aria-hidden="true" viewBox="0 0 22 8" className="h-2 w-[22px] flex-none">
                <line
                  x1="1"
                  x2="21"
                  y1="4"
                  y2="4"
                  stroke={COR[s.cor]}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeDasharray={s.tracejada ? "5 4" : undefined}
                />
              </svg>
              {s.nome}
            </li>
          ))}
        </ul>
      ) : null}

      <div
        ref={caixa}
        tabIndex={0}
        role="group"
        aria-label={`${rotulo}. ${dicaDeTeclado}`}
        className="relative rounded-base [touch-action:pan-y]"
        onPointerDown={marcarPelaPosicao}
        onPointerMove={marcarPelaPosicao}
        onPointerLeave={(evento) => {
          if (evento.pointerType === "mouse") setMarcado(null);
        }}
        onKeyDown={aoTeclar}
        onFocus={(evento) => {
          // So o foco por teclado abre a dica sozinho; no toque e no mouse quem abre e o ponteiro.
          if (ativo === null && total > 0 && evento.currentTarget.matches(":focus-visible")) setMarcado(total - 1);
        }}
        onBlur={() => setMarcado(null)}
      >
        <svg
          aria-hidden="true"
          width={largura}
          height={ALTURA}
          viewBox={`0 0 ${largura} ${ALTURA}`}
          className="block h-auto w-full overflow-visible"
        >
          <defs>
            {series.map((s, k) => (
              <linearGradient key={s.nome} id={`${prefixo}-g${k}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor={COR[s.cor]} stopOpacity="0.34" />
                <stop offset="1" stopColor={COR[s.cor]} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>

          {grade.map((linha) => (
            <g key={linha.valor}>
              <line
                x1={margens.esquerda}
                x2={largura - margens.direita}
                y1={linha.y}
                y2={linha.y}
                className="stroke-regua"
                strokeWidth="1"
              />
              <text x={margens.esquerda - 10} y={linha.y + 5} textAnchor="end" className="fill-muted text-[0.875rem]">
                {formatarEscala(linha.valor)}
              </text>
            </g>
          ))}

          {meses.map((mes, i) => {
            const ehUltimo = i === total - 1;
            return (
              <g key={mes.chave}>
                <line
                  x1={geo.xs[i]}
                  x2={geo.xs[i]}
                  y1={margens.topo}
                  y2={yBase}
                  className="stroke-regua"
                  strokeWidth="1"
                  strokeDasharray="3 4"
                />
                {(total - 1 - i) % geo.passoDosRotulos === 0 ? (
                  <text
                    x={geo.xs[i]}
                    y={ALTURA - 9}
                    textAnchor="middle"
                    className={cn("text-[0.875rem]", ehUltimo ? "fill-tinta font-bold" : "fill-muted")}
                  >
                    {mes.curto}
                  </text>
                ) : null}
              </g>
            );
          })}

          {series.map((s, k) => {
            const desenho = geo.series[k];
            const ultimo = desenho.pontos[desenho.pontos.length - 1];
            return (
              <g key={s.nome}>
                {desenho.area ? <path d={desenho.area} fill={`url(#${prefixo}-g${k})`} /> : null}
                <path
                  d={desenho.linha}
                  fill="none"
                  stroke={COR[s.cor]}
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray={s.tracejada ? "7 5" : undefined}
                />
                {ultimo ? (
                  <circle cx={ultimo[0]} cy={ultimo[1]} r="5" className="fill-painel" stroke={COR[s.cor]} strokeWidth="2.4" />
                ) : null}
              </g>
            );
          })}

          {ativo !== null ? (
            <g>
              <line
                x1={geo.xs[ativo]}
                x2={geo.xs[ativo]}
                y1={margens.topo}
                y2={yBase}
                className="stroke-tinta"
                strokeWidth="1"
                opacity="0.5"
              />
              {series.map((s, k) => (
                <circle
                  key={s.nome}
                  cx={geo.xs[ativo]}
                  cy={geo.series[k].pontos[ativo][1]}
                  r="4.5"
                  className="stroke-painel"
                  fill={COR[s.cor]}
                  strokeWidth="2"
                />
              ))}
            </g>
          ) : null}
        </svg>

        {mesAtivo ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-1.5 z-5 grid min-w-[150px] gap-[3px] rounded-lg bg-escuro px-3 py-[9px] text-[0.875rem] text-creme shadow-[0_8px_22px_rgba(0,0,0,0.28)]"
            style={{
              left: `${lado}%`,
              transform: lado > 70 ? "translateX(-100%)" : lado < 30 ? "translateX(0)" : "translateX(-50%)",
            }}
          >
            <b className="font-display">{mesAtivo.completo}</b>
            {series.map((s) => (
              <span key={s.nome} className="flex items-center gap-[7px] text-creme/80">
                <i className="inline-block size-2 flex-none rounded-full" style={{ background: COR[s.cor] }} />
                {s.nome}
                <strong className="ml-auto pl-3 font-display tabular-nums text-white">
                  {formatarValor(s.valores[ativo as number])}
                </strong>
              </span>
            ))}
          </div>
        ) : null}

        {/* Anuncia o mes marcado pelo teclado para quem usa leitor de tela. */}
        <p className="sr-only" aria-live="polite">
          {mesAtivo
            ? `${mesAtivo.completo}: ${series.map((s) => `${s.nome} ${formatarValor(s.valores[ativo as number])}`).join(", ")}`
            : ""}
        </p>

        <table className="sr-only">
          <caption>{legendaDaTabela}</caption>
          <thead>
            <tr>
              <th scope="col">{colunaDoMes}</th>
              {series.map((s) => (
                <th key={s.nome} scope="col">
                  {s.nome}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {meses.map((mes, i) => (
              <tr key={mes.chave}>
                <th scope="row">{mes.completo}</th>
                {series.map((s) => (
                  <td key={s.nome}>{formatarValor(s.valores[i])}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

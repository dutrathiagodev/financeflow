import { graficos } from "@/content/graficos";
import type { MesDoGrafico } from "@/domain/market/chart";
import type { MesRotulado } from "./line-chart";

/** Poe o texto (curto e completo) em cada mes da janela. */
export function rotularMeses(meses: readonly MesDoGrafico[]): MesRotulado[] {
  return meses.map((m) => ({
    chave: m.chave,
    curto: graficos.mesCurto(m.mes),
    completo: graficos.mesCompleto(m.mes, m.ano),
  }));
}

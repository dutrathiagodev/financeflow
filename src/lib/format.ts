// Formatacao para a tela (apresentacao). Nao arredonda: o arredondamento a centavos e do dominio.

const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

/** "R$ 566,80" (com espaco sem quebra, para o valor nao partir em duas linhas). */
export function formatarReais(valor: number): string {
  return reais.format(valor);
}

/** "2026-11-27" -> "27/11/2026". Troca de lugar o texto, sem Date, para o fuso nao mudar o dia. */
export function formatarData(dataIso: string): string {
  const [ano, mes, dia] = dataIso.split("-");
  return `${dia}/${mes}/${ano}`;
}

const mes = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric", timeZone: "UTC" });

/** "2026-11" -> "Novembro de 2026". UTC para o fuso do aparelho nao puxar o mes para tras. */
export function formatarMes(mesIso: string): string {
  const [ano, numero] = mesIso.split("-").map(Number);
  const texto = mes.format(Date.UTC(ano, numero - 1, 1));
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

/** "+ R$ 450,00" / "− R$ 311,70": sinal explicito, para nao depender so da cor (RF05). */
export function formatarComSinal(
  valor: number,
  tipo: "receita" | "despesa" | "aporte" | "resgate",
): string {
  const entra = tipo === "receita" || tipo === "aporte";
  return `${entra ? "+" : "−"} ${reais.format(Math.abs(valor))}`;
}

const percentual = new Intl.NumberFormat("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** 13.75 -> "13,75%". */
export function formatarPercentual(valor: number): string {
  return `${percentual.format(valor)}%`;
}

/** Variacao do dia com sinal explicito: "+1,65%" / "−1,65%" (nao depende so da cor). */
export function formatarVariacao(valor: number): string {
  return `${valor < 0 ? "−" : "+"}${percentual.format(Math.abs(valor))}%`;
}

const escala = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });

/** Rotulo curto do eixo vertical: 1500 -> "1,5 mil", 250 -> "250". */
export function formatarEscala(valor: number): string {
  return valor >= 1000 ? `${escala.format(valor / 1000)} mil` : String(Math.round(valor));
}

const inteiros = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
  maximumFractionDigits: 0,
});

/** 334450 -> "R$ 334.450", para valores altos como o bitcoin. */
export function formatarReaisInteiros(valor: number): string {
  return inteiros.format(valor);
}

const dataEHora = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

/** Instante (ms) -> "28/11 22:54", no fuso do aparelho. */
export function formatarDataEHora(instante: number): string {
  return dataEHora.format(instante).replace(",", "");
}

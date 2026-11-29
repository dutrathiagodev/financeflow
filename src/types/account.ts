// Tipos do dominio de contas expostos a camadas externas. A definicao fica em src/domain
// (a regra de dependencia manda de fora para dentro); aqui so reexportamos.
export type {
  Cartao,
  CategoriaDeInvestimento,
  CorDoCartao,
  FormaDePagamento,
  IndiceDeReferencia,
  Investimento,
  Meta,
  Movimentacao,
  OperacaoDeInvestimento,
  TipoMovimentacao,
} from "@/domain/account/types";

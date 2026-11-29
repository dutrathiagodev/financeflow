/** Resultado de uma operacao que pode falhar por motivo esperado (em vez de lancar excecao). */
export type Result<T, E> = { ok: true; valor: T } | { ok: false; erro: E };

export function ok<T>(valor: T): Result<T, never> {
  return { ok: true, valor };
}

export function falha<E>(erro: E): Result<never, E> {
  return { ok: false, erro };
}

/** Transforma o valor de um resultado de sucesso; a falha passa adiante sem mudar. */
export function mapear<T, U, E>(resultado: Result<T, E>, fn: (valor: T) => U): Result<U, E> {
  return resultado.ok ? ok(fn(resultado.valor)) : resultado;
}

/** Encadeia outra operacao que tambem pode falhar; para na primeira falha. */
export function encadear<T, U, E>(
  resultado: Result<T, E>,
  fn: (valor: T) => Result<U, E>,
): Result<U, E> {
  return resultado.ok ? fn(resultado.valor) : resultado;
}

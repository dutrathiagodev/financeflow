# Integração contínua (CI)

Todo PR e todo push para `main` e `develop` roda `.github/workflows/ci.yml` com Node da `.nvmrc` (24):

| Passo | Comando |
| --- | --- |
| Instalar | `npm ci` |
| Lint | `npm run lint` |
| Tipos | `npm run typecheck` |
| Testes | `npm test` |
| Build | `npm run build` |

Os mesmos comandos rodam localmente antes de cada commit. Se um falha, o PR fica vermelho.

## Cobertura das regras de negócio

`src/domain/cobertura.test.ts` roda junto com os testes e confere duas coisas:

1. cada função exportada de `src/domain` aparece no teste do próprio arquivo;
2. cada regra RN01 a RN15 que já tem código no domínio é citada em pelo menos um teste.

A RN15 (fórmulas na exportação .xlsx, card FF-0039) mora na camada de apresentação (`src/components/sections/planilha/exportar.ts`), não no domínio, por isso continua na lista `AINDA_SEM_CODIGO_NO_DOMINIO` do teste. Ela é coberta por `exportar.test.ts`, que abre o .xlsx gerado e confere as abas e as fórmulas.

## PR com CI vermelho não é mesclado

Isso é uma configuração do GitHub, não do código. Para ativar (precisa de permissão de administrador do repositório):

1. Settings → Branches → Add branch ruleset (ou Branch protection rule) para `main` e `develop`.
2. Marcar **Require a pull request before merging**.
3. Marcar **Require status checks to pass** e escolher o check **lint, typecheck, test e build**.
4. Marcar **Require branches to be up to date before merging**.

O check só aparece na lista depois que o workflow rodar uma vez em algum PR.

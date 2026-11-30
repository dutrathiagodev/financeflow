# Organização do projeto

Guia rápido para quem abre o repositório pela primeira vez: onde cada coisa está e por quê.

## Visão geral

FinanceFlow é um app de controle financeiro pessoal feito com **Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 e Vitest**. Não tem servidor próprio nem banco de dados: os dados ficam no `localStorage` do navegador. Só o painel "Mercado agora" consulta APIs públicas (Banco Central e AwesomeAPI).

## Estrutura de pastas

```text
financeflow/
├── src/
│   ├── app/              Rotas e layout (só composição): /, /lancamentos, /planilha, /cartoes, /investimentos
│   ├── components/       Telas e peças visuais (React)
│   │   ├── ui/           Peças reutilizáveis: botão, campo, cartão, gaveta, aviso, barra de progresso
│   │   ├── layout/       Estrutura da página: menu lateral, cabeçalho, barra inferior, tema, carregamento
│   │   ├── sections/     Uma pasta por tela: painel, lancamentos, cartoes, planilha, investimentos, graficos
│   │   └── data/         Componentes que ligam a tela aos dados (mercado, exclusão de parcelas)
│   ├── application/      Casos de uso, portas e hooks de estado (useState, contextos)
│   ├── domain/           Regras de negócio puras: dinheiro, lançamentos, cartões, planilha, investimentos
│   ├── infrastructure/   Adaptadores: localStorage e APIs de mercado
│   ├── content/          Textos e dados estáticos da interface (nada de texto solto nos componentes)
│   └── lib/              Utilitários genéricos: formatação, foco, contraste
├── docs/                 Documentação (este arquivo, PRD, arquitetura, evidências, imagens do README)
├── public/               Imagens e logo
└── .github/workflows/    CI: lint, typecheck, testes e build
```

## Regra de dependência (Clean Architecture)

As setas apontam sempre para dentro. O domínio não conhece React, Next, `fetch` nem `localStorage`.

```text
app -> components -> application -> domain
                          ^
infrastructure -----------+   (implementa as portas que a application define)
```

O teste `src/architecture.test.ts` quebra o build se alguém importar uma camada de fora para dentro do domínio. Detalhes em [`architecture/clean-architecture.md`](architecture/clean-architecture.md).

## Como um lançamento percorre o app

1. O usuário preenche o formulário (`components/sections/lancamentos/movement-form.tsx`) com `useState`.
2. O formulário valida pelas regras de `domain/account/validation.ts` e chama a ação do hook `use-transactions`.
3. A `application` atualiza a conta e salva pela porta de armazenamento; a `infrastructure` grava no `localStorage`.
4. Totais, saldo, planilha do ano e gráficos são **calculados** a partir da lista (`domain/account/summary.ts`, `annual-sheet.ts`), nunca digitados. Por isso nunca discordam da tela.

## Telas

| Rota | O que faz |
|------|-----------|
| `/` Painel | Saldo, resumo do mês, gastos por categoria, últimas movimentações |
| `/lancamentos` | Formulário, filtros (tipo, categoria, pagamento, mês), lista, exclusão com desfazer, gráfico |
| `/planilha` | 12 meses lado a lado; exporta em .xlsx (com fórmulas), CSV ou copia os lançamentos |
| `/cartoes` | Cartões, fatura aberta, limite, compras parceladas |
| `/investimentos` | Aportes e resgates, metas, rendimento estimado e mercado |

## Estilo, movimento e carregamento

- **Tokens de design** (cores, raios, espaços, tema claro/escuro) ficam em `src/app/globals.css`. Os componentes só usam classes utilitárias.
- **Movimento** é curto e suave: entrada das telas com fade, gaveta que sobe, avisos, barras que crescem, botões que reagem ao toque. Tudo é desligado para quem pede movimento reduzido (`prefers-reduced-motion`).
- **Carregamento:** enquanto os dados salvos são lidos, aparece um esqueleto da própria tela (`components/layout/loading-screen.tsx`), com blocos que brilham. Botões ocupados (Exportar, Atualizar mercado) mostram um indicador girando.
- **Rolagem e campos de seleção** seguem o tema: barras finas e arredondadas, e listas de seleção no estilo do app.
- **Acessibilidade:** contraste AA, alvos de toque de 44 px, texto de apoio a partir de 14 px, foco visível, gaveta que fecha com Esc, `Lighthouse Accessibility 100` nas 5 páginas.

## Testes e qualidade

| Comando | O que roda |
|---------|-----------|
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Vitest: domínio, componentes, arquitetura, acessibilidade, cobertura de regras |
| `npm run build` | Build de produção |

O CI roda os quatro em cada PR e em cada push na `main` e na `develop`. As duas branches são protegidas: só entram por PR com o CI verde.

## Fluxo de trabalho

GitFlow simplificado: `develop` recebe as features por PR; `develop` vai para a `main` por uma PR de release, e a `main` publica na Vercel. Só existem essas duas branches de longa duração; as de feature são apagadas ao mergear.

## Outros documentos

- [`Prd/2_PRD_FinanceFlow.html`](Prd/2_PRD_FinanceFlow.html): requisitos, regras de negócio, telas e design system
- [`architecture/system-design.md`](architecture/system-design.md): decisões de sistema (bibliotecas, dados, saídas)
- [`architecture/clean-architecture.md`](architecture/clean-architecture.md): camadas e regra de dependência
- [`architecture/ci.md`](architecture/ci.md): como funciona o CI e a cobertura de regras
- [`architecture/feature.spec.md`](architecture/feature.spec.md): como especificar uma feature

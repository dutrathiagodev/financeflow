<h1 align="center">
  <img src="src/app/icon.svg" alt="FinanceFlow" width="64" valign="middle" /> FinanceFlow
</h1>

<p align="center">
  <a href="https://github.com/dutrathiagodev/financeflow/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/dutrathiagodev/financeflow/ci.yml?branch=main&label=CI&style=flat&color=98CF86&labelColor=1f2f24" alt="Status do CI" /></a>
  <img src="https://img.shields.io/badge/Next.js-16-98CF86?style=flat&labelColor=1f2f24" alt="Next.js 16" />
  <img src="https://img.shields.io/badge/React-19-98CF86?style=flat&labelColor=1f2f24" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-strict-98CF86?style=flat&labelColor=1f2f24" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind-4-98CF86?style=flat&labelColor=1f2f24" alt="Tailwind CSS 4" />
  <img src="https://img.shields.io/badge/testes-Vitest-98CF86?style=flat&labelColor=1f2f24" alt="Testes com Vitest" />
</p>

<p align="center">
  <strong>Controle financeiro pessoal: receitas, despesas, cartões, investimentos e a planilha do ano.</strong><br/>
  Seus dados ficam só no seu navegador. Sem cadastro, sem servidor e sem anúncios.
</p>

<h3 align="center"><a href="https://financeflow-project.vercel.app"><ins>Ver o site no ar</ins></a> &nbsp;·&nbsp; <a href="#como-rodar"><ins>Rodar o projeto</ins></a></h3>

<p align="center">
  <img src="docs/assets/painel.png" alt="Painel do FinanceFlow com saldo, faixa do mês, gastos por categoria e últimas movimentações" width="860" />
</p>

## Recursos

<table>
<tr>
<td width="46%" valign="middle">

### Lançamentos sem atrito

Registre uma receita ou despesa em poucos toques, com mensagens de erro claras em cada campo. Filtre por tipo, categoria, forma de pagamento e mês, e exclua com **desfazer**. O saldo, as receitas e as despesas se atualizam sozinhos.

</td>
<td width="54%">
  <img src="docs/assets/lancamentos.png" alt="Aba Lançamentos com resumo, faixa do mês e gráfico de receitas e despesas" width="100%" />
</td>
</tr>
<tr>
<td width="46%" valign="middle">

### Cartões e parcelas

Cadastre cartões com a cor do banco e veja a **fatura aberta**, o **limite disponível** e o vencimento de cada um. Compre em **1x a 12x**: cada parcela cai na fatura certa e a última ajusta os centavos, então a soma sempre fecha.

</td>
<td width="54%">
  <img src="docs/assets/cartoes.png" alt="Aba Cartões com dois cartões, faturas abertas e lista de compras" width="100%" />
</td>
</tr>
<tr>
<td width="46%" valign="middle">

### Planilha do ano

Os 12 meses lado a lado, com categorias nas linhas, **sobra** e **saldo no fim do mês**. Ela não guarda dado nenhum: vem da mesma lista de lançamentos, então nunca discorda da tela. Exporte em **Excel (.xlsx)** com 4 abas e fórmulas ligadas aos lançamentos (editou no Excel, os totais recalculam), em **CSV** (abre com acentos no Excel e no Google Planilhas) ou **copie os lançamentos** para colar numa planilha.

</td>
<td width="54%">
  <img src="docs/assets/planilha.png" alt="Planilha do ano com categorias por mês" width="100%" />
</td>
</tr>
<tr>
<td width="46%" valign="middle">

### Investimentos e mercado

Registre aportes e resgates em uma lista própria, que **não mexe no saldo**. Defina metas com barra de progresso e acompanhe o **valor estimado** de cada investimento. O painel *Mercado agora* mostra Selic, CDI, IPCA, dólar, euro e bitcoin, e continua funcionando sem internet.

</td>
<td width="54%">
  <img src="docs/assets/investimentos.png" alt="Aba Investimentos com mercado agora, rendimento estimado e total investido" width="100%" />
</td>
</tr>
</table>

- **Tema claro e escuro:** segue a preferência do sistema na primeira visita e lembra a sua escolha.
- **Do celular ao desktop:** sem rolagem lateral a partir de 360 px, alvos de toque de 44 a 48 px e botão "+ Nova" ao alcance do polegar.
- **Acessível:** contraste AA, rótulos em todos os campos, foco visível, gaveta que fecha com Esc e respeito a `prefers-reduced-motion`.
- **Seus dados ficam com você:** tudo é salvo no `localStorage`. Dado inválido ou corrompido é descartado com segurança e não derruba o app.
- **Falha de rede não trava nada:** sem internet, o *Mercado agora* mostra o último valor guardado e o resto do app segue normal.

<p align="center">
  <img src="docs/assets/painel-escuro.png" alt="Painel no tema escuro" width="62%" />
  &nbsp;
  <img src="docs/assets/celular.png" alt="Lançamentos no celular, 390 px de largura" width="22%" />
</p>

<p align="center">
  <strong>⭐ Gostou do projeto?</strong><br/>
  Deixa uma estrela aqui no topo da página. É de graça e leva um segundo.
</p>

## Como rodar

Requer Node.js 20.9 ou mais novo (o `.nvmrc` indica a 24).

```bash
git clone https://github.com/dutrathiagodev/financeflow.git
cd financeflow
npm install
npm run dev        # http://localhost:3000
```

Na primeira visita o app abre com alguns dados de exemplo. Para voltar a eles, use **Restaurar dados de exemplo** no rodapé do menu.

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript |
| `npm test` | Testes unitários (Vitest) |
| `npm run build` | Build de produção |

O CI roda lint, typecheck, testes e build em cada PR e em cada push na `main` e na `develop`. As duas branches são protegidas: só entram por PR com o CI verde.

## Como é feito

**Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4 e Vitest.** Fontes via `next/font`: Bricolage Grotesque (títulos e números) e Hanken Grotesk (texto).

O projeto segue **Clean Architecture**, e um teste (`src/architecture.test.ts`) quebra o build se alguém importar uma camada de fora para dentro do domínio.

```text
src/domain/          Regras de negócio puras (sem React, Next, fetch ou localStorage)
src/application/     Casos de uso, portas e hooks de estado
src/infrastructure/  Adaptadores: localStorage e APIs de mercado (Banco Central, AwesomeAPI)
src/components/      Apresentação: ui, layout e sections
src/app/             Rotas, layout e metadata (só composição)
src/content/         Textos e dados estáticos da interface
docs/                PRD, plataforma de referência e especificações de arquitetura
```

Regra de dependência: `app -> components -> application -> domain`. A `infrastructure` implementa as portas definidas em `application`.

<details>
<summary>Regras de negócio que o domínio garante (e os testes cobrem)</summary>

- **Dinheiro em centavos:** valores arredondados no domínio, nunca na tela. R$ 100,00 em 3x vira 33,33 + 33,33 + 33,34.
- **Cartão só para despesa (RN04):** receitas nunca têm cartão.
- **Fatura aberta (RN05):** compras depois do último fechamento. Disponível = limite − fatura aberta.
- **Remover cartão não apaga compras (RN06):** elas passam a "sem cartão".
- **Investimento não é despesa (RN07):** fica fora dos totais de receitas e despesas.
- **Total investido (RN08):** aportes − resgates; resgate maior que o investido não é salvo.
- **Planilha sem dados próprios (RN10)** e **sobra e saldo calculados sozinhos (RN11).**
- **Exportação com fórmulas (RN15):** no .xlsx, cada valor da planilha do ano é fórmula ligada às abas Lançamentos e Investimentos.
- **Parcelas futuras (RN12):** aparecem na lista e na planilha, mas só entram nos totais quando a data chega.
- **Rendimento é estimativa (RN13):** nunca altera o saldo nem o total investido.
- **Rede que falha não quebra o app (RN14).**

Um teste (`src/domain/cobertura.test.ts`) exige pelo menos um teste por função exportada do domínio e por regra de negócio.

</details>

## Documentação

- [`docs/organizacao-do-projeto.md`](docs/organizacao-do-projeto.md): como o projeto está organizado (pastas, camadas, telas, fluxo de um lançamento)
- [`docs/Prd/2_PRD_FinanceFlow.html`](docs/Prd/2_PRD_FinanceFlow.html): requisitos, regras de negócio, fluxos, telas, modelo de dados, design system e identidade visual
- [`docs/Prd/1_Landing_FinanceFlow.html`](docs/Prd/1_Landing_FinanceFlow.html): landing page de referência
- [`docs/Prd/3_Plataforma_FinanceFlow.html`](docs/Prd/3_Plataforma_FinanceFlow.html): plataforma de exemplo funcionando em um único HTML
- [`docs/architecture/`](docs/architecture): especificação, arquitetura limpa, system design e como funciona o CI
- [`docs/design-referencias/`](docs/design-referencias): capturas de tela do PRD para usar de referência

## Equipe

Trabalho em equipe da FAP (ADS, GTI e Redes), organizado em épicos, features e histórias no Trello.

<table>
<tr>
<td align="center"><a href="https://github.com/dutrathiagodev"><img src="https://github.com/dutrathiagodev.png?size=96" width="72" alt="Thiago" /><br/><sub><b>Thiago Dutra</b></sub></a></td>
<td align="center"><a href="https://github.com/MuriloTFROTB"><img src="https://github.com/MuriloTFROTB.png?size=96" width="72" alt="Murilo" /><br/><sub><b>Murilo Pereira</b></sub></a></td>
<td align="center"><a href="https://github.com/piresvitorgabriel-spec"><img src="https://github.com/piresvitorgabriel-spec.png?size=96" width="72" alt="Vitor" /><br/><sub><b>Vitor Gabriel</b></sub></a></td>
<td align="center"><a href="https://github.com/sousafrancielio"><img src="https://github.com/sousafrancielio.png?size=96" width="72" alt="Francielio" /><br/><sub><b>Franciélio Sousa</b></sub></a></td>
</tr>
</table>

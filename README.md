![GitHub CI](https://github.com/marceloalencar/calculadora-serpro/actions/workflows/nextjs.yml/badge.svg)

# Calculadora SERPRO

Simulador de salário do **Analista PGCS (8h) do SERPRO**. A partir da
posição na tabela salarial e das escolhas do empregado (gratificações,
dependentes, plano de saúde, Serpros etc.), calcula o contracheque do mês:
proventos, descontos e líquido.

**Acesse:** <https://marceloalencar.github.io/calculadora-serpro/>

Os valores são estimativas e podem divergir da folha real. Os cálculos
foram conferidos com contracheques reais, que viraram testes
automatizados.

## O que o simulador calcula

- **Remuneração:** salário-base pela tabela salarial (nível e degrau),
  gratificação de classe, GFE, GFC e auxílio-alimentação.
- **Tributos:** INSS (faixas progressivas, com teto) e IRRF pela tabela
  mensal, com deduções legais ou desconto simplificado (o mais vantajoso)
  e a redução da Lei 15.270/2025.
- **Plano de saúde (PAS/Serpro):** mensalidade por faixa etária do titular
  e dos dependentes, participação do Serpro e plano odontológico.
- **Serpros (previdência complementar, plano PS-II):** contribuição básica
  e variável.
- **Folhas especiais:** férias (com venda de dias e média de horas
  extras), 13º salário (1ª e 2ª parcelas) e PPLR.
- **Gratificação por Tempo de Serviço (GTS):** quinquênio do PGCS (5% do
  salário a cada 5 anos, até 35%) para quem foi admitido de 09/09/2022 a
  16/10/2024 (ACT 2025/2027, cláusula 58ª).
- **Horas extras** a 50% e 100%, **sobreaviso** (33%), contribuição sindical e outros descontos.
- **Reajuste hipotético e retroativo** pagos com atraso.
- **Períodos de referência:** cada período usa as tabelas vigentes naquele
  mês (desde 01/2024), e a linha do tempo da página mostra o que mudou em
  cada um.
- **Comparação de simulações:** duas simulações lado a lado, com a
  diferença de cada linha do contracheque (ex.: promoção, mudança de GFC,
  adesão ao Serpros).

Cada campo tem um botão **?** que explica como ele entra no cálculo.

## Tecnologias

- [Next.js 14](https://nextjs.org/) (App Router) com exportação estática
  (`output: "export"`), sem backend: todo o cálculo roda no navegador.
- React 18 e [Tailwind CSS](https://tailwindcss.com/).
- [Vitest](https://vitest.dev/) para os testes e ESLint
  (`next/core-web-vitals`) para o lint.
- Node.js 24 (`.nvmrc`, a mesma versão do CI) e Yarn 1 (`yarn.lock`).

## Como rodar

```bash
yarn install
yarn dev        # servidor de desenvolvimento em http://localhost:3000
yarn test       # testes (vitest run)
yarn test:watch # testes em modo watch
yarn lint       # ESLint
yarn build      # gera o site estático em out/
```

## Estrutura do projeto

```
src/
  app/          layout, página e estilos globais
  components/   formulário, resultado (dashboard), comparação e ajuda
  data/         tabelas que mudam com o tempo, cada uma com sua `vigencia`
  service/      regras de cálculo (PGCS, tributos, férias, 13º, PPLR...)
  util/         arredondamento da folha e formatação de valores
tests/          testes, incluindo contracheques reais conferidos
docs/           guias de manutenção
```

As tabelas em `src/data/` usam o campo `vigencia` ("AAAA-MM"): para cada
mês, `porVigencia` (`src/data/vigencia.js`) escolhe a tabela mais recente
que não seja posterior a ele. Os períodos que aparecem na página ficam em
`src/data/periodos.js`.

## Manutenção das tabelas

As tabelas salariais, de tributos, do plano de saúde, do Serpros e da PPLR
mudam ao longo do ano. Antes de atualizar, leia:

- [Calendário de atualizações: quais tabelas mudam, onde ficam e em que mês](docs/atualizacoes.md)
- [PPLR: cálculo, fontes e como atualizar a cada ano](docs/pplr.md)

Em resumo: atualize a tabela com a nova `vigencia`, inclua um período em
`src/data/periodos.js`, acrescente o contracheque real do mês nos testes e
rode `yarn test` e `yarn lint`.

## Integração contínua e deploy

- `.github/workflows/tests.yml`: roda testes e lint em pull requests e em
  pushes para branches diferentes de `main`.
- `.github/workflows/nextjs.yml`: em pushes na `main`, roda os testes, faz
  o build e publica o site no GitHub Pages.

## Fontes

- [Tabelas salariais (Portal da Transparência Serpro)](https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/carreiras)
- [Regulamentos do plano de saúde PAS/Serpro](https://passerpro.impactomedica.com.br/regulamentos/)
- [Serpros - Plano PS-II](https://semprecomvoce.serpros.com.br/)

## Licença

[MIT](LICENSE).

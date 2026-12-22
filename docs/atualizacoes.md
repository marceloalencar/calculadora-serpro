# Calendário de atualizações das tabelas

Este guia lista as tabelas do simulador que mudam com o tempo, onde ficam
no código, de onde vêm e em que mês costumam mudar. As datas são as
observadas até 2026; confira sempre o comunicado oficial.

Todas as tabelas usam o campo `vigencia` ("AAAA-MM"): a função
`porVigencia` (`src/data/vigencia.js`) escolhe, para cada mês, a tabela
mais recente que não seja posterior a ele. Para incluir uma tabela nova,
basta adicionar um objeto com a nova `vigencia` no início da lista.

## Resumo por mês

| Mês | O que muda | Arquivo |
|---|---|---|
| Janeiro | INSS: faixas e teto (portaria interministerial MPS/MF) | `src/data/tributos.js` |
| Janeiro (quando houver lei) | IR: tabela mensal, desconto simplificado, redução da Lei 15.270 e tabela da PLR | `src/data/tributos.js` |
| Março | Balanço anual e Relatório PLR: valores da PPLR do ano anterior | `src/data/pplr.js` |
| Maio | Data-base do ACT: tabela salarial, GFE, GFC e auxílio-alimentação | `src/data/pgcs.js` |
| Maio | VRS do Serpros (reajuste pelo INPC) | `src/data/serpros.js` |
| Maio, agosto e novembro | Balanços trimestrais: lucro para a estimativa da PPLR | `src/data/pplr.js` |
| Junho | Pagamento da PPLR e da 1ª parcela do 13º (sem tabela nova; conferir contracheque) | testes |
| Agosto (folha de agosto ou setembro) | Plano odontológico: mensalidade (reajuste do contrato INPAO) | `src/data/plano-saude.js` |
| Setembro e/ou dezembro | Plano de saúde: participação do Serpro e valor mínimo | `src/data/plano-saude.js` |
| Outubro a março | Negociação da PPLR: atas e ACT PPLR (percentuais e regras) | `src/data/pplr.js` |
| Dezembro | Plano de saúde: mensalidades por faixa etária (reajuste anual) | `src/data/plano-saude.js` |
| Dezembro | Folha do 13º (2ª parcela): conferir contracheque | testes |

Toda mudança que afeta a folha também precisa de um **período** novo em
`src/data/periodos.js` (veja o fim deste guia).

## Detalhes por tabela

### Tabela salarial, GFE, GFC e auxílio-alimentação

- **Arquivo:** `src/data/pgcs.js` (`tabelasCarreira`).
- **Quando:** data-base em **maio**. O ACT 2025/2027 é bianual: o 1º ano
  (maio/2025) teve reajuste de 6,32% e o 2º (maio/2026), de 5,11%. O
  próximo acordo vale a partir de maio/2027.
- **Atraso na assinatura:** se o ACT for assinado depois de maio, a folha
  continua com a tabela antiga e a nova entra no mês em que a folha mudar,
  com o retroativo pago de uma vez. Em 2024 (ACT assinado em 17/10/2024,
  depois da greve) e em 2025 a folha mudou em **outubro** (5 meses de
  retroativo). Nesse caso:
  - a entrada nova em `tabelasCarreira` usa como `vigencia` o mês em que a
    folha passou a usá-la (ex.: `"2025-10"`), não maio;
  - o período desse mês recebe `retroativo: { meses, tabelaAnterior,
    descricao }` em `src/data/periodos.js`.
- **Fonte:** Portal da Transparência do Serpro → Servidores → Carreiras
  (tabelas salariais e série histórica); texto do ACT.
- **Auxílio-alimentação:** 24 tíquetes por mês × valor facial (cláusula
  66ª do ACT). Guarde o valor facial em `tiquete` e o mensal em
  `alimentacao` (24 × `tiquete`). No mês de admissão ou desligamento, o
  número de tíquetes é proporcional aos dias (24 × dias ÷ 30, arredondado).
- **Cota negocial (custeio sindical):** 50% de um salário-dia, descontada
  uma vez no 2º mês após a assinatura do ACT (12/2024 e 12/2025; ACT
  2025/2027, cláusula 69ª). A cada novo ACT, marque o período desse mês com `cotaNegocial`
  em `src/data/periodos.js`.
- **Não mudam com o ACT** (mesmo arquivo): percentuais da GHA por classe,
  divisor das horas extras, 33% do sobreaviso, participação de 8% no auxílio-alimentação e
  percentual do sindicato. Só revise se o ACT disser algo.
- **GTS** (`gts`, mesmo arquivo): quinquênio do PGCS, 5% a cada 5 anos,
  até 35%, para admitidos de 09/09/2022 a 16/10/2024 (cláusula 58ª do
  ACT). O empregado escolhe o percentual. Quando sair o 1º contracheque
  com GTS (a partir de 09/2027), confira o valor e as incidências e
  transforme-o em teste.

### VRS do Serpros

- **Arquivo:** `src/data/serpros.js` (`historicoVrs`).
- **Quando:** **maio**, reajuste pelo INPC (R$ 505,08 em 05/2023,
  R$ 521,39 em 05/2024, R$ 549,13 em 05/2025 e R$ 571,70 em 05/2026).
- **Fonte:** site do Serpros, notícia "Valor de Referência do PS-II".
- **Atenção:** a contribuição de risco está suspensa (`riscoSuspenso`);
  ela foi descontada até 03/2025 (`riscoSuspensoDesde`, em
  `src/data/serpros.js`; prorrogada até 03/2027) e pode voltar. Se voltar,
  troque a constante por uma lista com vigências.

### INSS

- **Arquivo:** `src/data/tributos.js` (campo `inss` da tabela do período).
- **Quando:** **janeiro**, com o novo salário mínimo (portaria
  interministerial MPS/MF publicada no início do ano).
- **Fonte:** gov.br/inss, tabela de contribuição do empregado.

### IR mensal e IR da PLR

- **Arquivo:** `src/data/tributos.js` (campos `irrf` e `plr`).
- **Quando:** só quando muda a lei. Houve mudanças em 05/2023, 02/2024
  e 05/2025 (novas tabelas mensais) e em 01/2026 (redução da Lei
  15.270/2025). A tabela da PLR acompanha as mudanças da tabela mensal (a
  atual vale desde 05/2025).
- **Fonte:** Receita Federal, tabelas do IRPF e de tributação da PLR.

### Plano de saúde (PAS/Serpro)

- **Arquivo:** `src/data/plano-saude.js`.
- **Mensalidades por faixa etária** (`tabelasMensalidade`): reajuste anual
  em **dezembro**. O PAS publica um comunicado com o percentual antes da
  tabela; até a tabela sair, use os valores estimados (tabela anterior ×
  índice) com `estimada: true`, como em 12/2026 (+10,13%).
- **Participação do Serpro e valor mínimo** (`tabelasParticipacao`): por
  faixa de nível. Mudou em **12/2023**, **12/2024**, **09/2025**,
  **12/2025** e **12/2026** (estimada com o mesmo índice das mensalidades;
  a prévia de 12/2026 confirma os níveis 101 a 104). Quando os PDFs saírem,
  troque os valores e retire `estimada`.
- **Fonte:** site do PAS/Serpro → Regulamentos (PDFs "Valores de
  mensalidade por faixas etárias" e "Valores de participação").
- **Atenção:** confira com um contracheque. Na tabela de 12/2024, a folha
  usou R$ 380,08 de participação, e não os R$ 380,07 do PDF.

### Plano odontológico

- **Arquivo:** `src/data/plano-saude.js` (`tabelasOdontologico`).
- **Quando:** reajuste anual com efeitos em **1º de agosto**. A folha pode
  aplicar o valor só no mês seguinte (em 2024, na folha de setembro).
- **Valores:** R$ 9,99 até a folha de 08/2024, R$ 10,09 da folha de
  09/2024 a 07/2025 e
  R$ 10,66 a partir de 08/2025, por beneficiário. O empregado paga 50% de
  cada pessoa; o meio centavo vai para o centavo par (5,045 → 5,04).
- **Fonte:** comunicados da Superintendência de Pessoas na intranet
  ("Valor da mensalidade do PAS Odonto/Serpro é reajustado").

### PPLR

- **Arquivo:** `src/data/pplr.js`. Passo a passo completo e exemplo com
  os números reais em [docs/pplr.md](pplr.md).
- **Quando:** relatório da PLR e balanço anual em **março**; pagamento em
  **junho**; balanços trimestrais em maio, agosto e novembro (para
  atualizar o lucro estimado); negociação de outubro a março.

## Como incluir um período novo

1. Atualize a tabela que mudou (com a nova `vigencia`).
2. Em `src/data/periodos.js`, inclua no início de `periodos` um objeto
   com `inicio` ("AAAA-MM" do mês em que a folha mudou), `rotulo` e a
   lista `mudancas` em texto. Ajuste o `rotulo` do período anterior, que
   passa a terminar no mês de antes (ex.: "05/2025 a 07/2025").
3. Se houver retroativo, inclua `retroativo` no período (veja acima).
4. Em `tests/`, acrescente o contracheque real do mês (as linhas da folha
   e o líquido), como em `tests/contracheques.test.js` e
   `tests/periodos.test.js`.
5. Rode `yarn test` e `yarn lint`. O deploy na `main` roda os testes antes
   de publicar.

## Regras de cálculo que não mudam com as tabelas

Conferidas com os contracheques; só revise se um contracheque novo
divergir:

- **Arredondamento:** meio centavo vai para o centavo par (arredondamento
  bancário). Nas férias, o valor do dia é truncado em 4 casas.
- **INSS:** cada faixa truncada nos centavos. **FGTS:** truncado.
- **Serpros:** básica de 1%; variável sobre o que excede 8 VRS; risco
  (enquanto não suspenso) também no 13º e nos acertos do retroativo.
- **13º proporcional:** remuneração × avos ÷ 12 (contracheque 13/2024).
- **Férias, 13º e PPLR:** IR calculado à parte (veja os comentários em
  `src/service/pgcs.js` e `src/service/ferias.js`).

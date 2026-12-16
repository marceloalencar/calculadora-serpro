# PPLR: como o simulador calcula e como atualizar

A PPLR (Programa de Participação nos Lucros ou Resultados) de um exercício
é paga no ano seguinte, em geral em junho. O simulador calcula a PPLR do
**Analista sem GFC** (sem Gratificação de Função Comissionada), que é o
público principal da ferramenta.

> **Limitação:** a parcela variável (25% do valor total) é escalonada por
> cargo e por nível de GFC, e o Serpro não publica essa escala. Para quem
> tem GFC, o valor real é maior que o do simulador. Técnicos e Auxiliares
> recebem a mesma parcela linear, mas uma parcela variável diferente.

Os dados ficam em `src/data/pplr.js`, o cálculo em `src/service/pplr.js`,
a tabela de IR da PLR em `src/data/tributos.js` (campo `plr`) e os testes
em `tests/pplr.test.js`.

## 1. Regras (ACT PPLR)

- **Valor total do programa:** limitado a 6,25% do lucro líquido e a 25%
  dos dividendos. Na prática é **25% do dividendo mínimo obrigatório**,
  multiplicado pela escala de pagamento das metas.
- **Distribuição:**
  - 75% linear: 12% desse total para o quadro externo e 88% para o quadro
    interno, em partes iguais;
  - 25% proporcional ao cargo e ao nível de GFC, só para o quadro interno.
- **Redutores:** proporcional aos dias trabalhados no ano; afastamentos
  acima de 15 dias que suspendem o contrato são descontados; cada falta
  injustificada reduz 10% (até 10 faltas).
- **Encargos:** não há INSS, Serpros nem FGTS. O IR é exclusivo na fonte,
  pela **tabela anual da PLR**, sobre o total recebido no ano, sem somar
  ao salário.

## 2. Fórmula

```
lucro ajustado    = lucro líquido − reserva legal (5%) + ajustes
dividendo mínimo  = 25% × lucro ajustado
valor previsto    = 25% × dividendo mínimo
valor total       = valor previsto × escala de pagamento (metas)

linear (Analista) = valor total × 75% × 88% ÷ empregados equivalentes
variável          = linear × razão variável/linear do Analista (≈ 0,41)

PPLR no mês       = (linear + variável) × dias trabalhados ÷ dias do ano
                    × (1 − 10% × faltas)
```

*Empregados equivalentes* são os empregados do quadro interno contados
pelos dias trabalhados no ano. Para um programa publicado, saem do próprio
valor linear do Analista. Para estimar um ano novo, o simulador usa o
número do painel e um fator de calibração do último programa publicado
(equivalentes ÷ empregados no painel em dezembro).

O total integral do Analista sem GFC coincide com o **"valor médio
integral"** publicado no relatório da PLR, o que serve de conferência.

## 3. Onde buscar as informações

Tudo no [Portal da Transparência do Serpro](https://www.transparencia.serpro.gov.br/):

| Informação | Onde | Quando sai |
|---|---|---|
| Lucro líquido, reserva legal, ajustes e dividendo mínimo | Contas Anuais → demonstrações financeiras completas (publicação legal), quadro **"Destinação do resultado"** | ~março do ano seguinte |
| Lucro parcial do ano (para estimar) | Demonstrações Financeiras → ano → notas do trimestre (DRE "até o Xº Tri") | a cada trimestre |
| Valor previsto, % de realização, valor distribuído, valores menor/médio/maior integral | Servidores → PPLR → ano → **Relatório PLR** | ~março do ano seguinte |
| Regras (percentuais, redutores, escala de pagamento) | Servidores → PPLR → ano → **ACT PPLR** | negociado no fim do ano |
| Andamento da negociação | Servidores → PPLR → ano → atas | out. a mar. |
| Empregados do quadro interno | Servidores → Quadro de Pessoal e Remuneração (painel "Gestão Transparente de Pessoas", filtro **Competência**) | mensal |
| Tabela de IR da PLR | Receita Federal (tabela de PLR); muda quando muda a tabela mensal do IR | quando houver |
| Valores do Analista | contracheque de junho ou app do Serpro (menu PPLR), com os dias trabalhados | junho |

## 4. Como atualizar a cada ano

1. **Ano novo para estimar** (ex.: PPLR 2027): no início de
   `programasPPLR`, inclua um objeto com `estimativa: true`, `ano`,
   `pagamento`, `lucroLiquidoEstimado` (ex.: lucro acumulado do ano
   anualizado), `ajustesDividendo` (repita o do último balanço),
   `escala` (1 se as metas estiverem no caminho) e `empregadosInternos`
   (painel, competência mais recente).
2. **Durante o ano:** atualize `lucroLiquidoEstimado` a cada balanço
   trimestral e `empregadosInternos` quando quiser.
3. **Quando sair o relatório da PLR** (~março): troque o objeto estimado
   por um publicado, sem `estimativa`, com `lucroLiquido`,
   `dividendoMinimo`, `valorPrevisto`, `escala`, `valorDistribuido`,
   `valorMedioIntegral`, `empregadosInternos` (competência 12 do ano),
   `diasNoAno` e `analista: { linear, variavel }` **integrais**. Se só
   tiver o valor do Analista para menos dias, converta:
   integral = valor recebido × dias do ano ÷ dias trabalhados.
   Antes do pagamento, use `valorMedioIntegral` como total e divida pela
   razão do ano anterior (linear ≈ total ÷ 1,41).
4. **Tabela de IR da PLR:** se a Receita publicar uma nova, inclua em
   `src/data/tributos.js` (campo `plr` do período de vigência).
5. **Testes:** acrescente em `tests/pplr.test.js` o caso do contracheque
   real (como os de 06/2025 e 06/2026) e rode `yarn test`.

## 5. Exemplo com os números reais da PPLR 2025 (paga em 06/2026)

**Valor total** (demonstrações financeiras de 2025, "Destinação do
resultado"; relatório PLR 2025):

| Passo | Valor (R$) |
|---|---|
| Lucro líquido do exercício | 755.068.419,28 |
| − Reserva legal (5%) | 37.753.420,96 |
| + Realização da reserva de reavaliação | ~1.160 mil |
| = Lucro ajustado | 718.475 mil |
| Dividendo mínimo obrigatório (25%) | 179.618.712,52 |
| Valor previsto (25% do dividendo) | **44.904.678,11** (relatório) |
| Realização das metas: 99,61% → escala paga 99% | × 0,99 |
| Valor total distribuído | **44.455.631,34** (relatório) |

**Parcela linear do quadro interno:**

```
44.455.631,34 × 75% × 88% = 29.340.716,68
29.340.716,68 ÷ 4.880,21 (linear do Analista) = 6.012 empregados equivalentes
```

O painel mostra 6.056 empregados internos em 12/2025 (fator 0,993).

**Analista sem GFC, ano inteiro (365 dias):**

| Parcela | Valor (R$) |
|---|---|
| Linear | 4.880,21 |
| Variável (0,408 × linear) | 1.991,10 |
| **Total** | **6.871,31** = valor médio integral do relatório |
| IR (tabela da PLR: isento até 8.214,40 por ano) | 0,00 |

**Com menos dias** (PPLR 2024: 317 dias num ano de 366, valor integral
6.442,62, publicado como R$ 6.442):

```
linear   4.560,19 × 317 ÷ 366 = 3.949,67
variável 1.882,43 × 317 ÷ 366 = 1.630,41
total                          5.580,08
```

## 6. Estimativa da PPLR 2026 (paga em 2027)

Com o lucro de 2026 em R$ 1,71 bilhão (o lucro até o 3º trimestre,
R$ 1.279,9 milhões, anualizado: × 4 ÷ 3), metas a 100% e 6.242
empregados internos (11/2026):

```
lucro ajustado    1.706,57 mi × 95% + 1,16 mi = 1.622,40 mi
dividendo mínimo  25% = 405,60 mi
valor total       25% = 101,40 mi
equivalentes      6.242 × 0,9928 = 6.197
linear            101,40 mi × 66% ÷ 6.197 = 10.799,72
variável          × 0,408 = 4.406,23
total             15.205,95  (IR da PLR: 22,5% − 2.347,78 = 1.073,56)
```

Evolução do lucro de 2026 nas demonstrações trimestrais: R$ 824,3
milhões no 1º semestre e R$ 1.279,9 milhões até setembro (R$ 455,6
milhões só no 3º trimestre). A estimativa anterior, com o dobro do
1º semestre (R$ 1,65 bilhão), dava R$ 14.690,40.

Cuidados: a divisão de 2026 ainda está em negociação (a empresa indicou
que nenhum grupo deve receber menos que no ano anterior), o lucro do
4º trimestre pode ser diferente da média dos três primeiros, e o órgão controlador (SEST) pode impor
outros limites. O valor exato só sai no relatório da PLR 2026.

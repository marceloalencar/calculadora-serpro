// Textos de ajuda exibidos no ícone "?" ao lado de cada campo.

const FONTES = {
  tabelaSalarial: {
    rotulo: "Tabela salarial PGCS (Portal da Transparência Serpro)",
    url: "https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/carreiras",
  },
  planoSaude: {
    rotulo: "Regulamentos PAS/Serpro",
    url: "https://passerpro.impactomedica.com.br/regulamentos/",
  },
  serpros: {
    rotulo: "Serpros - Plano PS-II",
    url: "https://semprecomvoce.serpros.com.br/",
  },
  irrf: {
    rotulo: "Lei nº 15.270/2025 (redução do IR)",
    url: "https://planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15270.htm",
  },
  act: {
    rotulo: "ACT 2025/2027 do Serpro (Portal da Transparência Serpro)",
    url: "https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/acordo-coletivo-de-trabalho-act/act-serpro-2025-27_assinado.pdf",
  },
  pplr: {
    rotulo: "PPLR no Portal da Transparência Serpro (ACT e relatórios)",
    url: "https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/programa-de-participacao-nos-lucros-ou-resultados-pplr",
  },
};

export const ajuda = {
  periodo: {
    texto:
      "Mês de referência do cálculo. Cada período usa a tabela salarial, a GFE, a GFC, o auxílio-alimentação, o VRS do Serpros e as tabelas de INSS e IR que valiam na época. Veja o que mudou em cada um na seção \"Períodos\", no fim da página.",
    fonte: {
      rotulo: "Série histórica das tabelas (Portal da Transparência Serpro)",
      url: "https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/carreiras/serie-historica",
    },
  },
  nivel: {
    texto:
      "Nível salarial na tabela PGCS do Analista 8h (101 a 122). Define o salário base junto com o degrau.",
    fonte: FONTES.tabelaSalarial,
  },
  degrau: {
    texto: "Cada nível tem dois degraus, A e B. O degrau B é um pouco maior que o A.",
    fonte: FONTES.tabelaSalarial,
  },
  classe: {
    texto:
      "Gratificação por qualificação (GHA no contracheque), calculada como percentual do salário base: Classe I 15%, Classe II 20% e Classe III 25%.",
    fonte: FONTES.tabelaSalarial,
  },
  percentualGts: {
    texto:
      "Gratificação por Tempo de Serviço (GTS), os quinquênios do PGCS: 5% do salário nominal a cada 5 anos de efetivo exercício, até 35% (item 6.4 do capítulo 6 do PGCS). Vale para quem foi admitido de 09/09/2022 a 16/10/2024 (ACT 2025/2027, cláusula 58ª): ex.: admissão em 10/2022 = 5% a partir de 10/2027. Admitidos até 08/09/2022 têm anuênio (não simulado); a partir de 17/10/2024, não há adicional. Meses de contrato suspenso não contam. A GTS entra na remuneração (horas extras, férias, 13º, Serpros, INSS, IR e FGTS). Estimativa: nenhum contracheque com GTS foi conferido.",
    fonte: FONTES.act,
  },
  gfe: {
    texto:
      "Gratificação de Função Específica (FUNCAO COMISSIONADA TEC/FCA/GFE no contracheque). Valor fixo conforme o nível da função; 0 = sem função.",
    fonte: FONTES.tabelaSalarial,
  },
  gfc: {
    texto:
      "Gratificação de Função Comissionada (funções de gestão). Valor fixo conforme o nível da função; 0 = sem função.",
    fonte: FONTES.tabelaSalarial,
  },
  dependentes: {
    texto:
      "Dependentes para o Imposto de Renda. Cada um reduz a base do IR em R$ 189,59. Não altera o INSS.",
    fonte: FONTES.irrf,
  },
  alimentacao: {
    texto:
      "Auxílio-alimentação: 24 tíquetes por mês (jornada de 5 dias por semana, cláusula 66ª do ACT) × valor facial: R$ 57,31 a partir de 05/2026 (R$ 1.375,44); R$ 54,52 antes (R$ 1.308,48). Pago à parte no cartão, sem IR nem INSS, inclusive nas férias. Há desconto de 8% em folha (TIQUETE ALIMENTACAO-8%). Os 24 tíquetes extras de dezembro ficam no campo ao lado. Não incluído: o tíquete \"hora extra\" de 50% após 3 horas extras (§ 7º).",
  },
  cotaNegocial: {
    texto:
      "Contribuição para o custeio das entidades sindicais pela negociação do ACT (cota negocial): 50% de um salário-dia, descontado uma única vez, no 2º mês depois da assinatura do acordo. Vale para todos, sindicalizados ou não, salvo quem apresentou oposição por escrito ao sindicato no prazo de 20 dias. Foi descontada em 12/2024 (ACT 2024/2025: 8.578,84 ÷ 30 × 50% = R$ 142,98) e em 12/2025 (ACT 2025/2027, cláusula 69ª: 9.121,02 ÷ 30 × 50% = R$ 152,02). Não é dedutível do IR.",
  },
  tiquetesDezembro: {
    texto:
      "Em dezembro, o Serpro credita mais 24 tíquetes, numa única remessa, a quem estava com contrato ativo na assinatura do ACT (cláusula 66ª, § 6º). Os 8% também são descontados sobre eles: no contracheque de 12/2025, 2 × 104,68 = R$ 209,36; no de 12/2026, 8% de R$ 2.750,88 = R$ 220,07.",
  },
  sindicato: {
    texto:
      "Contribuição ao sindicato (ex.: SINDPD), descontada sobre o salário base. O padrão é 1,5%; ajuste se o seu sindicato cobrar outro percentual. Não reduz o IR.",
  },
  outrosDescontos: {
    texto:
      "Empréstimos consignados e outros descontos em folha, em reais. Entram apenas no líquido: não alteram INSS nem IR.",
  },
  planoSaude: {
    texto:
      "PAS/Serpro: para cada pessoa (titular e dependentes), mensalidade da faixa etária menos a participação do Serpro (desde 12/2026: R$ 649,93 até o nível 104; R$ 520,93, estimado, a partir do 105), respeitando um valor mínimo. Na folha, o plano não reduz o IR (é dedutível apenas na declaração anual).",
    fonte: FONTES.planoSaude,
  },
  idade: {
    texto: "Idade do titular, usada para definir a faixa etária da mensalidade.",
    fonte: FONTES.planoSaude,
  },
  dependentesPlano: {
    texto:
      "Dependentes no plano de saúde. Cada um paga a mensalidade da sua faixa etária, também com a participação do Serpro. Informe a idade de cada um.",
    fonte: FONTES.planoSaude,
  },
  odontologico: {
    texto: "Plano odontológico PAS: o empregado paga 50% da mensalidade de cada pessoa (titular e dependentes): R$ 5,33 desde 08/2025 (mensalidade de R$ 10,66), R$ 5,04 da folha de 09/2024 a 07/2025 (metade de R$ 10,09 = 5,045; na folha, o meio centavo vai para o centavo par) e R$ 5,00 antes disso (metade de R$ 9,99). O reajuste é anual, em agosto. Informe quantas pessoas usam o plano; 0 = não usa. Agregados pagam a mensalidade integral, o que o simulador não considera.",
    fonte: FONTES.planoSaude,
  },
  serpros: {
    texto:
      "Previdência complementar Serpros PS-II. Contribuição básica de 1% do salário de contribuição (salário + gratificação + GFE + GFC) e variável escolhida pelo participante, de 0% a 15%, sobre o que exceder 8 VRS (Valor de Referência Serpros, reajustado todo maio: R$ 571,70 desde 05/2026). As duas reduzem a base do IR.",
    fonte: FONTES.serpros,
  },
  percentualSerpros: {
    texto:
      "Percentual da contribuição variável (0% a 15%), aplicado sobre o salário de contribuição menos 8 VRS do período. O participante pode mudar o percentual quando quiser; a mudança vale a partir do mês seguinte.",
    fonte: FONTES.serpros,
  },
  idadeSerpros: {
    texto:
      "Idade na adesão ao plano, usada na contribuição de risco (taxa por idade sobre o salário de contribuição e sobre o que excede 14 VRS). A contribuição foi descontada até 03/2025 e está suspensa pela Serpros desde 04/2025, então a partir daí a idade não altera o valor.",
    fonte: FONTES.serpros,
  },
  minutosHoraExtra50: {
    texto:
      "Minutos de hora extra com adicional de 50%. Valor da hora = (salário + GHA + GTS + GFE + GFC) ÷ 200; com o adicional, × 1,5. Incide INSS, IR e FGTS; não entra na base do Serpros nem do sindicato. A hora extra é paga no mês seguinte, com a remuneração do mês em que foi feita: escolha o período e o nível daquele mês. Ex.: 483 min = 8h03.",
  },
  minutosHoraExtra100: {
    texto:
      "Minutos de hora extra com adicional de 100% (hora × 2). Mesma base e incidências da hora extra de 50%.",
  },
  minutosSobreaviso: {
    texto:
      "Minutos em sobreaviso (ADICIONAL SOBREAVISO-33%). Cada hora vale 33% da hora normal: (salário + GHA + GTS + GFE + GFC) ÷ 200 × 33%. Incide INSS, IR e FGTS; não entra na base do Serpros nem do sindicato. Ex.: 360 min (6h) com remuneração de R$ 12.781,79 = R$ 126,54 (contracheque de 12/2026).",
  },
  retroativoMeses: {
    texto:
      "Quando o acordo coletivo é assinado depois da data-base (maio), a folha continua com a tabela antiga e a diferença é paga depois, de uma vez. Cada verba do retroativo é a diferença mensal entre o valor novo e o antigo vezes os meses em atraso; Serpros, sindicato e tíquete são acertados do mesmo jeito. O IR incide sobre tudo no mês do pagamento. Não há prazo fixo: o atraso depende de quando o acordo é assinado (em 2024 e em 2025 foram 5 meses). Meses com férias têm parte do retroativo tributada à parte, o que o simulador não separa.",
  },
  folha: {
    texto:
      "Mensal: o contracheque do mês, que pode incluir férias e a 1ª parcela do 13º. 13º salário (2ª parcela): a folha própria paga em dezembro, só com o 13º e seus descontos (INSS, Serpros e IR calculados à parte).",
  },
  diasFeriasPeriodo: {
    texto:
      "Dias de férias que vão começar no mês seguinte. No mês anterior às férias (ex.: 08/2026 para férias em 09/2026), o Serpro paga o 1/3 constitucional (ABONO FERIAS ART.7INCISO-XVII) sobre os dias de gozo mais os vendidos: (remuneração + média de horas extras) ÷ 30 × dias ÷ 3. O IR do 1/3 é calculado à parte. Ex.: 15 dias + 10 vendidos, remuneração R$ 12.781,79 e média R$ 265,09 = R$ 3.624,13.",
  },
  diasFeriasVendidos: {
    texto:
      "Dias de férias vendidos (abono pecuniário, até 10): (remuneração + média de horas extras) ÷ 30 × dias. É isento de IR e INSS e é pago junto com o 1/3.",
  },
  mediaHorasExtrasFerias: {
    texto:
      "Média de horas extras usada nas férias (o Serpro calcula a partir das horas extras dos meses anteriores; veja o valor no contracheque). Entra no 1/3, no abono e na linha FERIAS S/EXTRAORDINARIO (média ÷ 30 × dias). Deixe em branco se não fez horas extras.",
  },
  diasFerias: {
    texto:
      "Dias de férias gozados neste mês. O SALARIO FERIAS (remuneração ÷ 30 × dias) sai da linha de salário, então o bruto não muda, mas o IR dele é calculado à parte, com as deduções de INSS e Serpros inteiras nos dois cálculos. Ex.: 15 dias = R$ 6.390,89; IR do mês R$ 301,34 e IR das férias R$ 301,33.",
  },
  primeiraParcela13: {
    texto:
      "Adiantamento de metade do 13º (salário + GHA + GFE + GFC) ÷ 2, sem descontos: INSS, Serpros e IR do 13º ficam para a 2ª parcela. Em 2025 e 2026 foi pago em junho. Ex.: R$ 12.285,63 ÷ 2 = 6.142,815 → R$ 6.142,82 (06/2026): na folha, o meio centavo vai para o centavo par (em 06/2025, 5.496,785 → R$ 5.496,78).",
  },
  diasTrabalhados: {
    texto:
      "Para o mês de admissão ou de desligamento: salário, GHA, GFE, GFC e auxílio-alimentação × dias ÷ 30. Em branco = mês inteiro. Ex.: admissão em 19/02/2024 = 12 dias: 8.230,68 × 12/30 = R$ 3.292,27. O auxílio-alimentação vem em tíquetes inteiros: 24 × 12/30 = 9,6 → 10 tíquetes × R$ 49,20 = R$ 492,00 (desconto de 8% = R$ 39,36).",
  },
  avos13: {
    texto:
      "Meses do ano com 15 dias ou mais de trabalho (avos). O 13º é proporcional: remuneração × meses ÷ 12. Em branco = 12 (ano inteiro). Ex.: no 13º de 2024, 10/12 de R$ 10.993,57 = R$ 9.161,31 (o contracheque mostrou 11/12 nos proventos e 1/12 nos descontos).",
  },
  mediaVariaveis13: {
    texto:
      "Média de verbas variáveis do ano, como horas extras (13SAL-FREQUENCIA/AD.TRANSFERENCIA no contracheque). Soma-se ao 13º e entra no INSS, no Serpros e no IR. Ex.: R$ 58,44 em 2025.",
  },
  adiantamento13: {
    texto:
      "Valor da 1ª parcela já recebida, descontado na 2ª. Em branco, usa metade da remuneração atual; informe o valor real se a tabela mudou entre o adiantamento e dezembro (em 2025: R$ 5.496,78, pago com as tabelas antigas).",
  },
  pplrAno: {
    texto:
      "Participação nos lucros do ano escolhido, paga no ano seguinte (em geral em junho). Valor total do programa = 25% do dividendo mínimo do Serpro (cerca de 5,94% do lucro líquido), dividido 75% de forma linear e 25% proporcional ao cargo e à GFC. O simulador usa os valores do Analista sem GFC, que coincidem com o \"valor médio integral\" do relatório da PLR (R$ 6.871,31 na PPLR 2025). Com função comissionada (GFC) a parcela variável é maior, e a escala não é publicada. Não há INSS, Serpros nem FGTS; o IR segue a tabela anual da PLR, à parte do salário.",
    fonte: FONTES.pplr,
  },
  pplrDias: {
    texto:
      "Dias trabalhados no ano de referência (vazio = ano inteiro). A PPLR é proporcional aos dias; afastamentos acima de 15 dias que suspendem o contrato também reduzem. Licenças maternidade, paternidade, adoção e por acidente de trabalho contam como trabalhados. Ex.: 317 dias em 2024 (ano de 366 dias) = R$ 5.580,08.",
    fonte: FONTES.pplr,
  },
  pplrFaltas: {
    texto: "Faltas injustificadas no ano de referência: cada uma reduz a PPLR em 10%, até 10 faltas.",
    fonte: FONTES.pplr,
  },
  pplrLucro: {
    texto:
      "Lucro líquido estimado do ano, em milhões de reais. O padrão é o lucro até o 3º trimestre anualizado (× 4 ÷ 3). A estimativa da PPLR é: 25% × 25% × (95% do lucro), dividido pelos empregados do quadro interno e calibrado com o último programa publicado. O valor exato só sai no relatório da PLR, depois do balanço anual.",
    fonte: FONTES.pplr,
  },
  pplrForaDaFolha: {
    texto:
      "Marque se a PPLR já foi depositada antes, por fora da folha (como a PPLR 2024, em 2025). O contracheque mostra a PPLR nos proventos e o mesmo valor em \"PLR - adiantamento\" nos descontos, sem mudar o líquido.",
  },
  reajuste: {
    texto:
      "Reajuste hipotético aplicado ao salário base, GFE, GFC e auxílio-alimentação. A gratificação acompanha o salário. Se o acordo atrasar, informe em \"Meses de retroativo\" quantos meses você estima que serão pagos depois.",
  },
};

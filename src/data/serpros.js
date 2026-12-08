// Serpros - Plano PS-II
// https://semprecomvoce.serpros.com.br/

import { porVigencia } from "./vigencia";

// Valor de Referência Serpros (VRS), reajustado todo mês de maio pelo INPC.
// https://serpros.com.br/tag/vrs/
export const historicoVrs = [
  // https://serpros.com.br/2026/05/22/o-valor-de-referencia-do-ps-ii-e-reajustado-para-r57170/
  { vigencia: "2026-05", valor: 571.7 },
  // https://serpros.com.br/2025/05/12/atualizacao-do-valor-de-referencia-serpro-ii-vrs-maio-2025/
  // Confere com contracheque de 04/2026 (contribuição variável de 5% = R$ 364,77)
  { vigencia: "2025-05", valor: 549.13 },
  { vigencia: "2024-05", valor: 521.39 },
  // Atualizado para R$ 505,08 em maio/2023 (notícia do Serpros de 17/05/2023).
  // Confere com contracheque de 03/2024: variável de 15% = R$ 813,70.
  { vigencia: "2023-05", valor: 505.08 },
];

export function vrsVigente(competencia) {
  return porVigencia(historicoVrs, competencia).valor;
}

// VRS mais recente
export const vrs = vrsVigente();

// Contribuição básica: percentual sobre o salário de contribuição
export const percentualBasico = 0.01;

// Contribuição variável incide sobre o que exceder este múltiplo da VRS
export const multiploVrsVariavel = 8;
export const percentualVariavelMaximo = 15;

// Contribuição de risco: suspensa pela Serpros a partir de 01/04/2025
// (prorrogada até 31/03/2027). Até 03/2025 era descontada todo mês.
// Contracheque de 03/2024, adesão aos 27 anos, salário de contribuição
// 9.465,28: 0,1116% × 9.465,28 + 0,3027% × (9.465,28 − 14 × 505,08) = 17,81.
export const riscoSuspensoDesde = "2025-04";

/** A contribuição de risco está suspensa na competência? (sem competência: hoje) */
export function riscoSuspensoEm(competencia) {
  return !competencia || competencia >= riscoSuspensoDesde;
}

export const multiploVrsRisco = 14;

// Taxas de risco por idade na adesão (índice 0 = 18 anos ... 47 = 65 anos)
export const taxaRiscoPA = [0,        // 18...
                   0,
                   0,
                   0.0201,
                   0.0822,
                   0.1575,
                   0.2281,
                   0.2677,
                   0.2757,
                   0.3027,
                   0.3170,
                   0.3551,
                   0.3729,
                   0.3964,
                   0.4298,
                   0.4704,
                   0.5071,
                   0.5408,
                   0.5581,
                   0.6367,
                   0.6434,
                   0.6286,
                   0.5764,
                   0.5704,
                   0.4944,
                   0.4706,
                   0.4685,
                   0.3208,
                   0.3319,
                   0.2709,
                   0.2555,
                   0.1502,
                   0.1078,
                   0.0890,
                   0.0821,
                   0.0679,
                   0.0669,
                   0.0483,
                   0.0670,
                   0.1149,
                   0.1139,
                   0.0953,
                   0.0705,
                   0.1267,
                   0.1189,
                   0.0660,
                   0.2158,
                   0.2158 ];

export const taxaRiscoPG = [0.0526,   // 18...
                   0.0526,
                   0.0526,
                   0.0475,
                   0.0456,
                   0.0444,
                   0.0502,
                   0.0635,
                   0.0966,
                   0.1116,
                   0.1397,
                   0.1348,
                   0.1553,
                   0.1587,
                   0.1697,
                   0.1465,
                   0.1402,
                   0.1131,
                   0.1090,
                   0.0893,
                   0.1120,
                   0.1185,
                   0.1366,
                   0.1374,
                   0.1668,
                   0.1613,
                   0.1434,
                   0.1272,
                   0.1097,
                   0.0845,
                   0.0455,
                   0.0291,
                   0.0151,
                   0.0101,
                   0.0036,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027,
                   0.0027 ];

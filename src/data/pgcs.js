// Dados da carreira PGCS - Analista 8h, por vigência.
// Fonte: https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/carreiras
// Série histórica: https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/carreiras/serie-historica

// `vigencia` é o mês em que a tabela passou a ser paga na folha; quando o
// acordo é assinado depois da data-base, `vigenciaLegal` guarda a data-base
// e a diferença é paga como retroativo.
// GFE e GFC: índice = nível da função (0 = sem função).
export const tabelasCarreira = [
  {
    vigencia: "2026-05",
    descricao: "Tabelas de maio/2026 (ACT 2025/2027)",
    // Tabela Salarial 01 PGCS - Analista 8h, vigência 01/05/2026
    tabelaSalarial: {
      101: { A: 9587.1, B: 9802.82 },
      102: { A: 10018.55, B: 10243.97 },
      103: { A: 10469.4, B: 10704.94 },
      104: { A: 10940.49, B: 11186.67 },
      105: { A: 11432.85, B: 11690.06 },
      106: { A: 11947.3, B: 12216.13 },
      107: { A: 12484.93, B: 12765.82 },
      108: { A: 13046.77, B: 13340.32 },
      109: { A: 13633.86, B: 13940.64 },
      110: { A: 14247.41, B: 14567.94 },
      111: { A: 14888.5, B: 15223.52 },
      112: { A: 15558.52, B: 15908.55 },
      113: { A: 16258.65, B: 16624.46 },
      114: { A: 16990.29, B: 17372.54 },
      115: { A: 17754.82, B: 18154.33 },
      116: { A: 18553.78, B: 18971.28 },
      117: { A: 19388.72, B: 19825.0 },
      118: { A: 20261.21, B: 20717.11 },
      119: { A: 21172.97, B: 21649.37 },
      120: { A: 22125.74, B: 22623.58 },
      121: { A: 23121.43, B: 23641.66 },
      122: { A: 24161.88, B: 24705.5 },
    },
    gfe: [
      0, 519.04, 562.65, 609.91, 661.15, 716.67, 776.9, 842.12, 912.87, 989.57,
      1072.67, 1162.81, 1260.46, 1366.36, 1481.13, 1605.48, 1740.37, 1886.57,
      2045.05, 2216.85, 2403.08, 2604.9, 2823.74, 3060.91, 3318.01, 3596.78,
      3898.87, 4226.4, 4581.42, 4966.26, 5383.4, 5835.62, 6325.79, 6857.2,
      7433.17, 8057.59, 8734.38, 9468.08, 10263.41, 11125.53, 12060.05,
    ],
    gfc: [
      0, 4229.15, 4998.09, 5767.0, 7689.35, 8073.81, 8458.33, 8842.74, 10765.13,
      11534.06, 12302.96, 14609.81, 14994.27, 15378.74, 18070.02, 20376.77,
    ],
    // ACT 2025/2027, cláusula 66ª, § 4º, b: 54,52 × 1,0511 = 57,31 por tíquete
    tiquete: 57.31,
    alimentacao: 1375.44, // 24 × 57,31
  },
  {
    // Vigência legal 05/2025, mas o ACT só foi assinado depois: a folha passou
    // a usar estas tabelas em 10/2025, com retroativo de 05 a 09/2025.
    vigencia: "2025-10",
    vigenciaLegal: "2025-05",
    descricao: "Tabelas de maio/2025 (ACT 2025/2027, reajuste de 6,32%)",
    // Tabela Salarial 01 PGCS - Analista 8h, vigência 01/05/2025 (emissão 06/10/2025)
    // .../serie-historica/2025-01-pgcs-tabela-salarial-01-analista-8-horas-1.pdf
    tabelaSalarial: {
      101: { A: 9121.02, B: 9326.25 },
      102: { A: 9531.49, B: 9745.95 },
      103: { A: 9960.42, B: 10184.51 },
      104: { A: 10408.61, B: 10642.82 },
      105: { A: 10877.03, B: 11121.74 },
      106: { A: 11366.47, B: 11622.23 },
      107: { A: 11877.97, B: 12145.2 },
      108: { A: 12412.49, B: 12691.77 },
      109: { A: 12971.04, B: 13262.91 },
      110: { A: 13554.76, B: 13859.71 },
      111: { A: 14164.68, B: 14483.42 },
      112: { A: 14802.13, B: 15135.14 },
      113: { A: 15468.22, B: 15816.25 },
      114: { A: 16164.29, B: 16527.96 },
      115: { A: 16891.66, B: 17271.74 },
      116: { A: 17651.77, B: 18048.98 },
      117: { A: 18446.12, B: 18861.19 },
      118: { A: 19276.2, B: 19709.93 },
      119: { A: 20143.63, B: 20596.87 },
      120: { A: 21050.08, B: 21523.72 },
      121: { A: 21997.36, B: 22492.3 },
      122: { A: 22987.23, B: 23504.42 },
    },
    // .../serie-historica/2025-09-pgcs-tabela-01-gratificacao-de-funcao-especifica-gfe-analista-1.pdf
    gfe: [
      0, 493.81, 535.3, 580.26, 629.01, 681.83, 739.13, 801.18, 868.49, 941.46,
      1020.52, 1106.28, 1199.18, 1299.93, 1409.12, 1527.43, 1655.76, 1794.85,
      1945.63, 2109.08, 2286.25, 2478.26, 2686.46, 2912.1, 3156.7, 3421.92,
      3709.32, 4020.93, 4358.69, 4724.82, 5121.68, 5551.92, 6018.26, 6523.83,
      7071.8, 7665.86, 8309.75, 9007.78, 9764.45, 10584.65, 11473.74,
    ],
    // .../serie-historica/2025-12-pgcs-tabela-de-gratificacao-de-funcao-de-confianca-gfc.pdf
    gfc: [
      0, 4023.55, 4755.1, 5486.63, 7315.53, 7681.3, 8047.12, 8412.84, 10241.78,
      10973.32, 11704.84, 13899.54, 14265.31, 14631.09, 17191.53, 19386.14,
    ],
    // ACT 2025/2027, cláusula 66ª, § 4º, a: 51,28 × 1,0632 = 54,52 por tíquete.
    // Contracheque de 04/2026: 8% de 1.308,48 = 104,68.
    tiquete: 54.52,
    alimentacao: 1308.48, // 24 × 54,52
  },
  {
    // Vigência legal 05/2024, mas o ACT 2024/2025 só foi assinado em
    // 17/10/2024 (depois da greve): a folha passou a usar estas tabelas em
    // 10/2024, com retroativo de 05 a 09/2024 (contracheque de 10/2024:
    // retroativo do salário 101-A = 5 × 348,16 = 1.740,80).
    vigencia: "2024-10",
    vigenciaLegal: "2024-05",
    descricao: "Tabelas de maio/2024 (ACT 2024/2025, reajuste de 4,23%)",
    // Série histórica 2024/2025: analista-8h-pgcs.pdf, gfe-analista-pgcs.pdf,
    // gfc-pgcs.pdf (vigência 01/05/2024, emissão 16/10/2024, reajuste de 4,23%).
    // Pagas na folha até 09/2025 (contracheque de 09/2025: 101-A = 8.578,84).
    tabelaSalarial: {
      101: { A: 8578.84, B: 8771.87 },
      102: { A: 8964.91, B: 9166.62 },
      103: { A: 9368.34, B: 9579.11 },
      104: { A: 9789.89, B: 10010.18 },
      105: { A: 10230.46, B: 10460.63 },
      106: { A: 10690.81, B: 10931.37 },
      107: { A: 11171.91, B: 11423.25 },
      108: { A: 11674.65, B: 11937.33 },
      109: { A: 12200.0, B: 12474.52 },
      110: { A: 12749.02, B: 13035.84 },
      111: { A: 13322.69, B: 13622.48 },
      112: { A: 13922.24, B: 14235.46 },
      113: { A: 14548.74, B: 14876.08 },
      114: { A: 15203.43, B: 15545.49 },
      115: { A: 15887.57, B: 16245.05 },
      116: { A: 16602.49, B: 16976.09 },
      117: { A: 17349.62, B: 17740.02 },
      118: { A: 18130.36, B: 18538.31 },
      119: { A: 18946.23, B: 19372.53 },
      120: { A: 19798.8, B: 20244.28 },
      121: { A: 20689.77, B: 21155.29 },
      122: { A: 21620.8, B: 22107.24 },
    },
    gfe: [
      0, 464.46, 503.48, 545.77, 591.62, 641.3, 695.19, 753.56, 816.86, 885.5,
      959.86, 1040.52, 1127.9, 1222.66, 1325.36, 1436.63, 1557.34, 1688.16,
      1829.98, 1983.71, 2150.35, 2330.94, 2526.77, 2739.0, 2969.06, 3218.51,
      3488.83, 3781.91, 4099.6, 4443.96, 4817.23, 5221.9, 5660.52, 6136.03,
      6651.43, 7210.18, 7815.79, 8472.33, 9184.02, 9955.46, 10791.7,
    ],
    gfc: [
      0, 3784.38, 4472.44, 5160.49, 6880.67, 7224.7, 7568.77, 7912.75, 9632.98,
      10321.03, 11009.07, 13073.31, 13417.33, 13761.37, 16169.61, 18233.77,
    ],
    tiquete: 51.28,
    alimentacao: 1230.72, // 24 × 51,28
  },
  {
    vigencia: "2023-05",
    descricao: "Tabelas de maio/2023 (ACT 2023/2024, reajuste de 4,87%)",
    // Série histórica 2023/2024: 01-analista8hpgcs.pdf, 09-gfeanalistapgcs.pdf,
    // 12-gfcpgcs.pdf (vigência 01/05/2023, emissão 04/10/2023).
    // Pagas na folha até 09/2024 (contracheque de 03/2024: 101-A = 8.230,68).
    tabelaSalarial: {
      101: { A: 8230.68, B: 8415.88 },
      102: { A: 8601.08, B: 8794.61 },
      103: { A: 8988.14, B: 9190.36 },
      104: { A: 9392.58, B: 9603.93 },
      105: { A: 9815.27, B: 10036.1 },
      106: { A: 10256.94, B: 10487.74 },
      107: { A: 10718.52, B: 10959.66 },
      108: { A: 11200.85, B: 11452.87 },
      109: { A: 11704.88, B: 11968.26 },
      110: { A: 12231.62, B: 12506.8 },
      111: { A: 12782.01, B: 13069.63 },
      112: { A: 13357.23, B: 13657.74 },
      113: { A: 13958.3, B: 14272.36 },
      114: { A: 14586.42, B: 14914.6 },
      115: { A: 15242.8, B: 15585.77 },
      116: { A: 15928.71, B: 16287.14 },
      117: { A: 16645.51, B: 17020.07 },
      118: { A: 17394.57, B: 17785.96 },
      119: { A: 18177.33, B: 18586.33 },
      120: { A: 18995.3, B: 19422.7 },
      121: { A: 19850.11, B: 20296.74 },
      122: { A: 20743.36, B: 21210.05 },
    },
    gfe: [
      0, 445.61, 483.05, 523.62, 567.61, 615.27, 666.98, 722.98, 783.71, 849.56,
      920.91, 998.29, 1082.13, 1173.04, 1271.57, 1378.33, 1494.14, 1619.65,
      1755.71, 1903.2, 2063.08, 2236.34, 2424.23, 2627.84, 2848.57, 3087.89,
      3347.24, 3628.43, 3933.22, 4263.61, 4621.73, 5009.98, 5430.8, 5887.01,
      6381.49, 6917.57, 7498.6, 8128.49, 8811.3, 9551.43, 10353.74,
    ],
    gfc: [
      0, 3630.8, 4290.93, 4951.06, 6601.43, 6931.5, 7261.6, 7591.62, 9242.04,
      9902.17, 10562.29, 12542.75, 12872.81, 13202.89, 15513.39, 17493.78,
    ],
    // Valor facial derivado do de 2024: 51,28 ÷ 1,0423 = 49,20. Confere com
    // o contracheque de 03/2024 (8% de 1.180,80 = 94,46) e com o mês de
    // admissão de 02/2024 (10 tíquetes × 49,20 = 492,00; 8% = 39,36).
    tiquete: 49.2,
    alimentacao: 1180.8, // 24 × 49,20
  },
];

// Auxílio-alimentação (ACT, cláusula 66ª): tíquetes creditados uma vez por
// mês; jornada de 5 dias por semana = 24 tíquetes (§ 2º). Valor do mês =
// 24 × valor facial do tíquete (`tiquete` em cada tabela).
export const tiquetesPorMes = 24;

// Participação do empregado no auxílio-alimentação (desconto em folha):
// 8% para o Analista 8h, níveis 101 a 122 (cláusula 66ª, § 8º)
export const participacaoAlimentacao = 0.08;

export const degraus = ["A", "B"];

// Gratificação por classe, em percentual do salário base
export const gratificacoes = {
  "Classe I": 0.15,
  "Classe II": 0.2,
  "Classe III": 0.25,
};

// Contribuição sindical (ex.: SINDPD): percentual sobre o salário base.
// Confere com contracheque: 1,5% de R$ 10.018,55 = R$ 150,28.
export const sindicato = {
  percentual: 1.5,
};

// Horas extras: valor da hora = (salário + GHA + GFE + GFC) / divisor.
// Conferido com contracheque 04/2026 (101-A): 483 min a 50% = R$ 705,68.
export const horaExtra = {
  divisor: 200,
  adicionais: [
    { chave: "minutosHoraExtra50", percentual: 50 },
    { chave: "minutosHoraExtra100", percentual: 100 },
  ],
};

// Sobreaviso: 33% da hora normal (mesma base e divisor da hora extra).
// Contracheque de 12/2026 (102-A, GFE 12): 12.781,79 ÷ 200 × 33% × 6h =
// R$ 126,54 (com 1/3 exato daria 127,82).
export const sobreaviso = { percentual: 33 };

// Gratificação por Tempo de Serviço (GTS): quinquênios do PGCS (item 6.4
// do capítulo 6) para os admitidos de 09/09/2022 a 16/10/2024 (ACT
// 2025/2027, cláusula 58ª, B): 5% do salário nominal a cada 5 anos de
// efetivo exercício, cumulativos, até 35%. Admitidos até 08/09/2022 têm
// anuênio (não simulado); a partir de 17/10/2024, nenhum adicional (C).
// O texto do PGCS não está no Portal da Transparência: os percentuais são
// os reproduzidos pelo SINDPPD/RS. Nenhum contracheque com GTS foi
// conferido (o 1º quinquênio só vence em 09/2027).
export const gts = {
  percentualPorQuinquenio: 5,
  maximoQuinquenios: 7, // 7 × 5% = 35%
};

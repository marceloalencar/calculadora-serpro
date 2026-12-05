// Dados da carreira PGCS - Analista 8h.
// Fonte: https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/carreiras

// Tabela Salarial 01 PGCS - Analista 8h, vigência 01/05/2026 (ACT 2025/2027)
// https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/carreiras/documentos/1-pgcs-tabela-salarial-01-analista-8-horas.pdf
export const tabelaSalarial = {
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
};

export const degraus = ["A", "B"];

// Gratificação por classe, em percentual do salário base
export const gratificacoes = {
  "Classe I": 0.15,
  "Classe II": 0.2,
  "Classe III": 0.25,
};

// Gratificação de Função Específica (índice = nível da função)
export const gfe = [
  0, 519.04, 562.65, 609.91, 661.15, 716.67, 776.9, 842.12, 912.87, 989.57,
  1072.67, 1162.81, 1260.46, 1366.36, 1481.13, 1605.48, 1740.37, 1886.57,
  2045.05, 2216.85, 2403.08, 2604.9, 2823.74, 3060.91, 3318.01, 3596.78,
  3898.87, 4226.4, 4581.42, 4966.26, 5383.4, 5835.62, 6325.79, 6857.2,
  7433.17, 8057.59, 8734.38, 9468.08, 10263.41, 11125.53, 12060.05,
];

// Gratificação de Função Comissionada (índice = nível da função)
export const gfc = [
  0, 4229.15, 4998.09, 5767.0, 7689.35, 8073.81, 8458.33, 8842.74, 10765.13,
  11534.06, 12302.96, 14609.81, 14994.27, 15378.74, 18070.02, 20376.77,
];

// Auxílio-alimentação e participação do empregado (desconto em folha)
export const alimentacao = {
  valor: 1375.44,
  participacao: 0.08,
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

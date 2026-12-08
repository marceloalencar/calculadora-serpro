import { porVigencia } from "./vigencia";

// IRRF sobre PLR (Lei nº 10.101/2000): tabela anual própria, de tributação
// exclusiva na fonte, sobre o total de PLR recebido no ano. Vigente desde
// 05/2025 (divulgada pela Receita Federal em 09/2025). Não há dedução de
// dependentes nem desconto simplificado.
const tabelaPLR2025 = {
  faixas: [
    { ate: 8214.4, aliquota: 0, deducao: 0 },
    { ate: 9922.28, aliquota: 0.075, deducao: 616.08 },
    { ate: 13167.0, aliquota: 0.15, deducao: 1360.25 },
    { ate: 16380.38, aliquota: 0.225, deducao: 2347.78 },
    { ate: Infinity, aliquota: 0.275, deducao: 3166.8 },
  ],
};

// IRRF sobre PLR de 02/2024 a 04/2025 (IN RFB nº 2.174/2024).
const tabelaPLR2024 = {
  faixas: [
    { ate: 7640.8, aliquota: 0, deducao: 0 },
    { ate: 9922.28, aliquota: 0.075, deducao: 573.06 },
    { ate: 13167.0, aliquota: 0.15, deducao: 1317.23 },
    { ate: 16380.38, aliquota: 0.225, deducao: 2304.76 },
    { ate: Infinity, aliquota: 0.275, deducao: 3123.78 },
  ],
};

// IRRF sobre PLR de 05/2023 a 01/2024.
const tabelaPLR2023 = {
  faixas: [
    { ate: 7407.11, aliquota: 0, deducao: 0 },
    { ate: 9922.28, aliquota: 0.075, deducao: 555.53 },
    { ate: 13167.0, aliquota: 0.15, deducao: 1299.7 },
    { ate: 16380.38, aliquota: 0.225, deducao: 2287.23 },
    { ate: Infinity, aliquota: 0.275, deducao: 3106.25 },
  ],
};

// INSS 2025 (Portaria Interministerial MPS/MF nº 6/2025), teto R$ 8.157,41.
// Confere com contracheque de 11/2025: R$ 951,62.
const inss2025 = {
  teto: 8157.41,
  faixas: [
    { ate: 1518.0, aliquota: 0.075 },
    { ate: 2793.88, aliquota: 0.09 },
    { ate: 4190.83, aliquota: 0.12 },
    { ate: 8157.41, aliquota: 0.14 },
  ],
};

// INSS 2024 (Portaria Interministerial MPS/MF nº 2/2024), teto R$ 7.786,02.
// Confere com contracheque de 03/2024: R$ 908,85 no teto.
const inss2024 = {
  teto: 7786.02,
  faixas: [
    { ate: 1412.0, aliquota: 0.075 },
    { ate: 2666.68, aliquota: 0.09 },
    { ate: 4000.03, aliquota: 0.12 },
    { ate: 7786.02, aliquota: 0.14 },
  ],
};

// IRRF mensal de 02/2024 a 04/2025 (MP 1.206/2024, convertida na
// Lei nº 14.848/2024). Confere com contracheque de 03/2024: R$ 1.202,32.
const irrf2024 = {
  faixas: [
    { ate: 2259.2, aliquota: 0, deducao: 0 },
    { ate: 2826.65, aliquota: 0.075, deducao: 169.44 },
    { ate: 3751.05, aliquota: 0.15, deducao: 381.44 },
    { ate: 4664.68, aliquota: 0.225, deducao: 662.77 },
    { ate: Infinity, aliquota: 0.275, deducao: 896.0 },
  ],
  deducaoDependente: 189.59,
  descontoSimplificado: 564.8,
  reducao: null,
};

// Tabelas de tributos por período de vigência.
// Para incluir um novo período, adicione um objeto no início da lista
// com a data de início da vigência ("AAAA-MM").

export const tabelasTributos = [
  {
    vigencia: "2026-01",
    descricao: "Impostos a partir de 01/2026",

    // INSS (empregado) - Portaria Interministerial MPS/MF nº 13/2026
    // Alíquotas progressivas: cada uma incide apenas sobre a parcela da faixa.
    inss: {
      teto: 8475.55,
      faixas: [
        { ate: 1621.0, aliquota: 0.075 },
        { ate: 2902.84, aliquota: 0.09 },
        { ate: 4354.27, aliquota: 0.12 },
        { ate: 8475.55, aliquota: 0.14 },
      ],
    },

    // IRRF - tabela progressiva mensal (vigente desde 05/2025)
    irrf: {
      faixas: [
        { ate: 2428.8, aliquota: 0, deducao: 0 },
        { ate: 2826.65, aliquota: 0.075, deducao: 182.16 },
        { ate: 3751.05, aliquota: 0.15, deducao: 394.16 },
        { ate: 4664.68, aliquota: 0.225, deducao: 675.49 },
        { ate: Infinity, aliquota: 0.275, deducao: 908.73 },
      ],
      deducaoDependente: 189.59,
      // Desconto simplificado mensal: usado no lugar das deduções legais
      // quando for mais vantajoso.
      descontoSimplificado: 607.2,

      // Redução da Lei nº 15.270/2025 (a partir de 01/2026)
      // Até R$ 5.000,00: imposto zerado (redução até R$ 312,89).
      // De R$ 5.000,01 a R$ 7.350,00: redução = 978,62 - 0,133145 x rendimentos.
      // Acima de R$ 7.350,00: sem redução.
      reducao: {
        limiteIsencao: 5000.0,
        reducaoMaximaIsencao: 312.89,
        limiteReducao: 7350.0,
        constante: 978.62,
        fator: 0.133145,
      },
    },

    // FGTS (recolhido pela empresa, não descontado)
    fgts: 0.08,

    // IRRF sobre PLR (tabela anual)
    plr: tabelaPLR2025,
  },
  {
    vigencia: "2025-05",
    descricao: "Impostos de 05/2025 a 12/2025",

    inss: inss2025,

    // IRRF - tabela progressiva mensal de 05/2025, sem a
    // redução da Lei 15.270/2025, que só vale a partir de 01/2026
    irrf: {
      faixas: [
        { ate: 2428.8, aliquota: 0, deducao: 0 },
        { ate: 2826.65, aliquota: 0.075, deducao: 182.16 },
        { ate: 3751.05, aliquota: 0.15, deducao: 394.16 },
        { ate: 4664.68, aliquota: 0.225, deducao: 675.49 },
        { ate: Infinity, aliquota: 0.275, deducao: 908.73 },
      ],
      deducaoDependente: 189.59,
      descontoSimplificado: 607.2,
      reducao: null,
    },

    fgts: 0.08,

    // IRRF sobre PLR (tabela anual)
    plr: tabelaPLR2025,
  },
  {
    vigencia: "2025-01",
    descricao: "Impostos de 01/2025 a 04/2025",
    inss: inss2025,
    irrf: irrf2024,
    fgts: 0.08,
    plr: tabelaPLR2024,
  },
  {
    vigencia: "2024-02",
    descricao: "Impostos de 02/2024 a 12/2024",
    inss: inss2024,
    irrf: irrf2024,
    fgts: 0.08,
    plr: tabelaPLR2024,
  },
  {
    vigencia: "2024-01",
    descricao: "Impostos de 01/2024",
    inss: inss2024,
    // IRRF mensal de 05/2023 a 01/2024 (Lei nº 14.663/2023)
    irrf: {
      faixas: [
        { ate: 2112.0, aliquota: 0, deducao: 0 },
        { ate: 2826.65, aliquota: 0.075, deducao: 158.4 },
        { ate: 3751.05, aliquota: 0.15, deducao: 370.4 },
        { ate: 4664.68, aliquota: 0.225, deducao: 651.73 },
        { ate: Infinity, aliquota: 0.275, deducao: 884.96 },
      ],
      deducaoDependente: 189.59,
      descontoSimplificado: 528.0,
      reducao: null,
    },
    fgts: 0.08,
    plr: tabelaPLR2023,
  },
];

export function tabelaVigente(competencia) {
  return porVigencia(tabelasTributos, competencia);
}

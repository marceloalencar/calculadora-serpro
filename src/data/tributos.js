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

    // INSS 2025 (teto R$ 8.157,41). Confere com contracheque de 11/2025: R$ 951,62
    inss: {
      teto: 8157.41,
      faixas: [
        { ate: 1518.0, aliquota: 0.075 },
        { ate: 2793.88, aliquota: 0.09 },
        { ate: 4190.83, aliquota: 0.12 },
        { ate: 8157.41, aliquota: 0.14 },
      ],
    },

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
];

export function tabelaVigente(competencia) {
  return porVigencia(tabelasTributos, competencia);
}

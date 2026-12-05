// Plano de saúde PAS/Serpro - Analista 8h.
// https://passerpro.impactomedica.com.br/regulamentos/
//
// Desconto em folha, por pessoa (titular e cada dependente):
//   max(mensalidade da faixa etária − participação do Serpro, valor mínimo)
// Conferido com contracheques: 12/2025 (titular 29 + dependente 27 anos)
// = 442,32 + 295,34 = 737,66; 04/2026 (só titular) = 442,32.

import { porVigencia } from "./vigencia";

export const faixasEtarias = [
  "0 – 18",
  "19 – 23",
  "24 – 28",
  "29 – 33",
  "34 – 38",
  "39 – 43",
  "44 – 48",
  "49 – 53",
  "54 – 58",
  "59 ou mais",
];

// Mensalidades por faixa etária (mesma ordem de faixasEtarias)
export const tabelasMensalidade = [
  {
    vigencia: "2026-12",
    descricao: "Mensalidades de dezembro/2026 (estimadas)",
    // Tabela ainda não publicada. Comunicado do PAS "Reajuste anual nas
    // mensalidades": reajuste de 10,13% a partir de 01/12/2026 no plano
    // tradicional. Valores estimados: dezembro/2025 × 1,1013, arredondados
    // ao centavo; podem diferir em centavos da tabela oficial.
    estimada: true,
    valores: [
      824.49, 866.1, 975.19, 1137.06, 1231.33, 1257.78, 1489.07, 1550.29,
      1744.67, 2689.62,
    ],
  },
  {
    vigencia: "2025-12",
    descricao: "Mensalidades de dezembro/2025",
    // Valores-de-Mensalidade-por-Faixa-Etaria-20251212-links-atualizados.pdf
    valores: [
      748.65, 786.43, 885.49, 1032.47, 1118.07, 1142.09, 1352.1, 1407.69,
      1584.19, 2442.22,
    ],
  },
  {
    vigencia: "2024-12",
    descricao: "Mensalidades de dezembro/2024",
    // Fonte: PAS/SERPRO, "Valores de mensalidade por faixas etárias",
    // início de vigência dezembro/2024 (Grupo I e Grupo II).
    valores: [
      578.6, 607.8, 684.36, 797.95, 864.11, 882.67, 1044.98, 1087.94, 1224.35,
      1887.49,
    ],
  },
  {
    vigencia: "2023-12",
    descricao: "Mensalidades de dezembro/2023",
    // 2023-Valores-de-Mensalidade-por-Faixas-Etarias-V2-editado-logo-preservada.pdf
    valores: [
      541.2, 568.52, 640.13, 746.38, 808.26, 825.62, 977.44, 1017.62, 1145.22,
      1765.49,
    ],
  },
];

// Participação do Serpro por pessoa e valor mínimo da mensalidade,
// por faixa de nível do Analista 8h.
export const tabelasParticipacao = [
  {
    vigencia: "2025-12",
    descricao: "Participação do Serpro de dezembro/2025",
    // Valores-de-participacao-Grupo-Facil-ajustado.pdf
    grupos: [
      { ateNivel: 104, participacao: 590.15, minimo: 168.3 },
      { ateNivel: 122, participacao: 473.01, minimo: 184.52 },
    ],
  },
  {
    vigencia: "2025-09",
    descricao: "Participação do Serpro de setembro/2025",
    // Valores-de-participacao-Grupo-I-2025-impactomedica-final.pdf
    grupos: [
      { ateNivel: 104, participacao: 456.1, minimo: 130.07 },
      { ateNivel: 122, participacao: 365.57, minimo: 142.61 },
    ],
  },
  {
    vigencia: "2024-12",
    descricao: "Participação do Serpro de dezembro/2024",
    // 2024-Valores-de-participacao-SERPRO-Grupo-I-2024-impactomedica-final.pdf
    grupos: [
      { ateNivel: 104, participacao: 380.07, minimo: 108.38 },
      { ateNivel: 122, participacao: 304.64, minimo: 118.84 },
    ],
  },
];

export function tabelasPlano(competencia) {
  return {
    mensalidade: porVigencia(tabelasMensalidade, competencia),
    participacao: porVigencia(tabelasParticipacao, competencia),
  };
}

// Plano odontológico: valor fixo mensal por pessoa (titular e dependentes).
// Contracheque com titular + 1 dependente: R$ 10,66.
export const odontologico = 5.33;

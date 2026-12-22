// Plano de saúde PAS/Serpro - Analista 8h.
// https://passerpro.impactomedica.com.br/regulamentos/
//
// Desconto em folha, por pessoa (titular e cada dependente):
//   max(mensalidade da faixa etária − participação do Serpro, valor mínimo)
// Conferido com contracheques: 12/2025 (titular 29 + dependente 27 anos)
// = 442,32 + 295,34 = 737,66; 04/2026 (só titular) = 442,32; prévia de
// 12/2026 (só titular, 29 a 33 anos) = 487,13.

import { porVigencia } from "./vigencia";
import { arredondarFolha } from "@/util/arredondamento";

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
    // ao centavo; podem diferir em centavos da tabela oficial. A prévia de
    // 12/2026 confirma só a faixa 29 – 33, já líquida da participação.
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
    vigencia: "2026-12",
    descricao: "Participação do Serpro de dezembro/2026 (estimada)",
    // Tabela ainda não publicada. A prévia do contracheque de 12/2026
    // (102-A, 30 anos) desconta 487,13 = 1.137,06 − 649,93, ou seja, a
    // participação também subiu 10,13% (590,15 × 1,1013 = 649,93). O mínimo
    // e os níveis 105 a 122 são estimados com o mesmo índice.
    estimada: true,
    grupos: [
      { ateNivel: 104, participacao: 649.93, minimo: 185.35 },
      { ateNivel: 122, participacao: 520.93, minimo: 203.21 },
    ],
  },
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
    // O PDF traz R$ 380,07 para os níveis 101 a 104, mas a folha desconta
    // 1 centavo a menos por pessoa: titular e dependente de 24 a 28 anos
    // pagaram 2 × 304,28 = 608,56 em 12/2024 e em 06/2025, e não
    // 2 × (684,36 − 380,07) = 608,58. Usa-se 380,08, o valor efetivo da folha.
    grupos: [
      { ateNivel: 104, participacao: 380.08, minimo: 108.38 },
      { ateNivel: 122, participacao: 304.64, minimo: 118.84 },
    ],
  },
  {
    vigencia: "2023-12",
    descricao: "Participação do Serpro de dezembro/2023",
    // 2023-Valores-de-Participacao-do-SERPRO-no-Custeio-de-Mensalidades-impactomedica-final.pdf
    // Confere com contracheque de 03/2024: titular e dependente de 24 a 28
    // anos = 2 × (640,13 − 355,51) = 569,24.
    grupos: [
      { ateNivel: 104, participacao: 355.51, minimo: 101.38 },
      { ateNivel: 122, participacao: 284.95, minimo: 111.16 },
    ],
  },
];

export function tabelasPlano(competencia) {
  return {
    mensalidade: porVigencia(tabelasMensalidade, competencia),
    participacao: porVigencia(tabelasParticipacao, competencia),
  };
}

// Plano odontológico (PAS Odonto/Serpro, INPAO): mensalidade integral por
// beneficiário. É paritário: o empregado paga 50% dele e de cada dependente
// (o agregado paga a mensalidade integral). Reajuste anual em agosto.
export const tabelasOdontologico = [
  // Comunicado de 17/07/2025: reajuste de 5,711%, efeitos a partir de
  // 01/08/2025. Contracheque com titular + 1 dependente: R$ 10,66.
  { vigencia: "2025-08", integral: 10.66 },
  // Comunicado de 11/09/2024: reajuste de 1,026% (+R$ 0,10), efeitos a
  // partir de 01/08/2024, mas aplicado na folha de 09/2024 (a vigência aqui
  // é o mês da folha). Contracheque de 06/2025 com titular + 1 dependente:
  // 2 × 5,04 = R$ 10,08.
  { vigencia: "2024-09", integral: 10.09 },
  // Valor anterior (10,09 − 0,10). Contracheque de 03/2024: R$ 5,00.
  { vigencia: "2023-08", integral: 9.99 },
];

export const participacaoEmpregadoOdontologico = 0.5;

/** Valor descontado do empregado por pessoa (titular ou dependente). */
export function odontologicoVigente(competencia) {
  const { integral } = porVigencia(tabelasOdontologico, competencia);
  // Empate no meio centavo vai para o par, como na folha:
  // 9,99 ÷ 2 = 4,995 → 5,00 (03/2024); 10,09 ÷ 2 = 5,045 → 5,04 (06/2025)
  return arredondarFolha(integral * participacaoEmpregadoOdontologico);
}

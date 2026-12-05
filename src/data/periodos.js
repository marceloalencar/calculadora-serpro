import { tabelasCarreira } from "./pgcs";
import { vrsVigente } from "./serpros";
import { odontologicoVigente, tabelasPlano } from "./plano-saude";
import { tabelaVigente } from "./tributos";
import { porVigencia } from "./vigencia";

// Períodos de referência do simulador: cada um começa numa competência
// ("AAAA-MM") em que alguma tabela mudou. O primeiro é o mais recente.
export const periodos = [
  {
    inicio: "2026-12",
    rotulo: "A partir de 12/2026",
    mudancas: [
      "Plano de saúde: mensalidades +10,13% (comunicado do PAS). Valores estimados até a publicação da tabela oficial",
      "Participação do Serpro mantida em R$ 590,15 por pessoa (níveis 101 a 104): o comunicado não fala em mudança",
    ],
  },
  {
    inicio: "2026-05",
    rotulo: "05/2026 a 11/2026",
    mudancas: [
      "Reajuste de 5,11% na tabela salarial, GFE e GFC (2º ano do ACT 2025/2027)",
      "Auxílio-alimentação: R$ 1.308,50 → R$ 1.375,44",
      "VRS do Serpros: R$ 549,13 → R$ 571,70 (INPC)",
    ],
  },
  {
    inicio: "2026-01",
    rotulo: "01/2026 a 04/2026",
    mudancas: [
      "IR: redução da Lei 15.270/2025 (isenção até R$ 5.000; redução parcial até R$ 7.350)",
      "INSS 2026: teto de R$ 8.157,41 → R$ 8.475,55 e novas faixas",
    ],
  },
  {
    inicio: "2025-12",
    rotulo: "12/2025",
    mudancas: [
      "Plano de saúde: mensalidades +29,39% e participação do Serpro de R$ 456,10 → R$ 590,15 por pessoa (níveis 101 a 104)",
    ],
  },
  {
    inicio: "2025-10",
    rotulo: "10/2025 a 11/2025",
    mudancas: [
      "Folha passa a usar as tabelas de maio/2025 (ACT 2025/2027, reajuste de 6,32%), assinado depois da data-base",
      "Retroativo de 5 meses (05 a 09/2025) pago em 10/2025: diferenças de salário, GHA, GFE e GFC, com acertos de Serpros, sindicato e tíquete",
      "Auxílio-alimentação: R$ 1.230,72 → R$ 1.308,50",
    ],
    // Reajuste pago com atraso em 2025: diferença entre as tabelas novas e as
    // que estavam na folha, multiplicada pelos meses em atraso. Os 5 meses
    // são o que aconteceu em 2025, não uma regra: o atraso depende de quando
    // cada acordo é assinado.
    retroativo: {
      meses: 5,
      tabelaAnterior: "2025-09",
      descricao: "Reajuste de 6,32% (ACT 2025/2027) de 05 a 09/2025",
    },
  },
  {
    inicio: "2025-09",
    rotulo: "09/2025",
    mudancas: [
      "Plano de saúde: participação do Serpro de R$ 380,07 → R$ 456,10 por pessoa (níveis 101 a 104)",
    ],
  },
  {
    inicio: "2025-08",
    rotulo: "08/2025",
    mudancas: [
      "Plano odontológico: mensalidade de R$ 10,09 → R$ 10,66 por beneficiário (reajuste de 5,711%); o empregado paga 50%: R$ 5,04 → R$ 5,33 por pessoa",
    ],
  },
  {
    inicio: "2025-05",
    rotulo: "05/2025 a 07/2025",
    mudancas: [
      "Data-base do ACT 2025/2027, ainda não assinado: a folha continua com as tabelas de maio/2024 (ACT 2024/2025)",
      "IR: nova tabela mensal (isenção até R$ 2.428,80; desconto simplificado de R$ 607,20)",
      "VRS do Serpros: R$ 521,39 → R$ 549,13 (INPC)",
    ],
  },
];

export const periodoMaisRecente = periodos[0].inicio;

export function buscarPeriodo(inicio) {
  return periodos.find((p) => p.inicio === inicio) ?? periodos[0];
}

/** Reúne as tabelas que valem no período (carreira, impostos e VRS). */
export function dadosDoPeriodo(inicio = periodoMaisRecente) {
  const periodo = buscarPeriodo(inicio);
  return {
    periodo,
    carreira: porVigencia(tabelasCarreira, periodo.inicio),
    carreiraAnterior: periodo.retroativo
      ? porVigencia(tabelasCarreira, periodo.retroativo.tabelaAnterior)
      : null,
    tributos: tabelaVigente(periodo.inicio),
    vrs: vrsVigente(periodo.inicio),
    plano: tabelasPlano(periodo.inicio),
    odontologico: odontologicoVigente(periodo.inicio),
  };
}

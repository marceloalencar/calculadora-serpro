// Programa de Participação nos Lucros ou Resultados (PPLR) do Serpro.
//
// Cada programa se refere a um exercício (ano de referência) e é pago no
// ano seguinte, em geral em junho. Os valores do Analista são INTEGRAIS
// (ano inteiro trabalhado, sem faltas) e valem para o Analista sem GFC
// (Gratificação de Função Comissionada): a parcela variável é escalonada
// por cargo e nível de GFC, e o Serpro não publica essa escala.
//
// Como atualizar a cada ano: veja docs/pplr.md.

export const programasPPLR = [
  {
    ano: 2026,
    pagamento: "06/2027 (previsão)",
    // Ainda sem relatório: o valor é estimado a partir do lucro líquido.
    estimativa: true,
    // Lucro líquido estimado do ano (R$). Padrão: lucro até o 3º trimestre
    // anualizado (R$ 1.279.929 mil × 4 ÷ 3, demonstrações do 3º trimestre
    // de 2026).
    lucroLiquidoEstimado: 1706572000,
    // Realização da reserva de reavaliação (ajuste da destinação do lucro).
    // Repete o valor de 2025 até sair o balanço.
    ajustesDividendo: 1160000,
    // Escala de pagamento estimada (100% = metas integralmente cumpridas).
    // Ata de 21/10/2026: metas com desempenho compatível com alcance integral.
    escala: 1,
    // Empregados do quadro interno (painel Gestão Transparente de Pessoas,
    // competência 11/2026).
    empregadosInternos: 6242,
  },
  {
    ano: 2025,
    pagamento: "06/2026",
    // Demonstrações financeiras 2025, quadro "Destinação do resultado"
    lucroLiquido: 755068419.28,
    dividendoMinimo: 179618712.52,
    // Relatório PLR 2025
    valorPrevisto: 44904678.11,
    escala: 0.99, // 99,61% de realização → 99% pela escala de pagamento
    valorDistribuido: 44455631.34,
    valorMedioIntegral: 6871.31,
    // Painel Gestão Transparente de Pessoas, competência 12/2025
    empregadosInternos: 6056,
    diasNoAno: 365,
    // Contracheque de 06/2026 (365 dias trabalhados)
    analista: { linear: 4880.21, variavel: 1991.1 },
  },
  {
    ano: 2024,
    pagamento: "06/2025 (adiantado por fora da folha)",
    lucroLiquido: 685160000,
    dividendoMinimo: 163237000,
    valorPrevisto: 40809234.04,
    escala: 1,
    valorDistribuido: 40809234.04,
    valorMedioIntegral: 6442, // publicado sem centavos
    empregadosInternos: 6161, // competência 12/2024
    diasNoAno: 366,
    // Contracheque de 06/2025 com 317 dias: 3.949,67 e 1.630,41, que
    // correspondem a 4.560,19 e 1.882,43 no ano inteiro (× 366 ÷ 317).
    analista: { linear: 4560.19, variavel: 1882.43 },
  },
];

// Regras do ACT PPLR 2025 (cláusulas 2ª, 3ª e 5ª)
export const regrasPPLR = {
  // O valor total é limitado a 25% dos dividendos (e a 6,25% do lucro);
  // na prática é 25% do dividendo mínimo obrigatório.
  percentualDosDividendos: 0.25,
  // Dividendo mínimo = 25% do lucro após a reserva legal (5%)
  percentualDividendoMinimo: 0.25,
  reservaLegal: 0.05,
  // 75% linear; desse total, 88% para o quadro interno
  parcelaLinear: 0.75,
  linearQuadroInterno: 0.88,
  // 25% proporcional ao cargo e à GFC (só quadro interno)
  parcelaProporcional: 0.25,
  // Cada falta injustificada reduz 10%, até 10 faltas
  reducaoPorFalta: 0.1,
  maximoFaltas: 10,
};

export function buscarProgramaPPLR(ano) {
  return programasPPLR.find((p) => p.ano === Number(ano));
}

export function ultimoProgramaPublicado() {
  return programasPPLR.find((p) => !p.estimativa);
}

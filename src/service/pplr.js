import {
  buscarProgramaPPLR,
  regrasPPLR as regras,
  ultimoProgramaPublicado,
} from "@/data/pplr";

const arredondar = (valor) => Math.round(valor * 100 + 1e-6) / 100;

const diasDoAno = (ano) =>
  (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0 ? 366 : 365;

/**
 * Valor total do programa a partir do lucro líquido (passo a passo da
 * destinação do resultado nas demonstrações financeiras):
 *   lucro ajustado = lucro − reserva legal (5%) + ajustes
 *   dividendo mínimo = 25% do lucro ajustado
 *   valor previsto = 25% do dividendo mínimo
 *   valor total = valor previsto × escala de pagamento (metas)
 */
export function estimarValorTotal({ lucroLiquido, ajustesDividendo = 0, escala = 1 }) {
  const lucroAjustado = lucroLiquido * (1 - regras.reservaLegal) + ajustesDividendo;
  const dividendoMinimo = lucroAjustado * regras.percentualDividendoMinimo;
  const valorPrevisto = dividendoMinimo * regras.percentualDosDividendos;
  return {
    lucroAjustado: arredondar(lucroAjustado),
    dividendoMinimo: arredondar(dividendoMinimo),
    valorPrevisto: arredondar(valorPrevisto),
    valorTotal: arredondar(valorPrevisto * escala),
  };
}

/**
 * Empregados equivalentes: quantos empregados de ano inteiro dividem a
 * parcela linear do quadro interno. Num programa publicado sai do valor
 * linear do Analista; o fator compara com o número do painel em dezembro
 * (admissões, desligamentos e afastamentos contam pelos dias).
 */
export function empregadosEquivalentes(programa) {
  const linearInterno = programa.valorDistribuido * regras.parcelaLinear * regras.linearQuadroInterno;
  return linearInterno / programa.analista.linear;
}

/**
 * Valores integrais do Analista sem GFC num ano ainda sem relatório:
 *   linear = valor total × 75% × 88% ÷ empregados equivalentes
 *   variável = linear × (variável ÷ linear do último programa publicado)
 */
export function estimarAnalista(programa, lucroLiquido = programa.lucroLiquidoEstimado) {
  const referencia = ultimoProgramaPublicado();
  const fatorEquivalencia =
    empregadosEquivalentes(referencia) / referencia.empregadosInternos;
  const equivalentes = programa.empregadosInternos * fatorEquivalencia;
  const total = estimarValorTotal({
    lucroLiquido,
    ajustesDividendo: programa.ajustesDividendo,
    escala: programa.escala,
  });
  const linear = arredondar(
    (total.valorTotal * regras.parcelaLinear * regras.linearQuadroInterno) / equivalentes
  );
  const razaoVariavel = referencia.analista.variavel / referencia.analista.linear;
  return {
    ...total,
    lucroLiquido,
    referencia: referencia.ano,
    equivalentes,
    razaoVariavel,
    linear,
    variavel: arredondar(linear * razaoVariavel),
  };
}

/**
 * PPLR do Analista sem GFC no mês do pagamento.
 * @param ano            exercício do programa (ex.: 2025, pago em 06/2026)
 * @param diasTrabalhados dias trabalhados no ano (vazio = ano inteiro)
 * @param faltas         faltas injustificadas no ano (−10% cada, até 10)
 * @param lucroLiquido   só para programa estimado: lucro do ano em R$
 */
export function calcularPPLR({ ano, diasTrabalhados, faltas = 0, lucroLiquido }) {
  const programa = buscarProgramaPPLR(ano);
  if (!programa) return null;

  const lucro = Number(lucroLiquido) > 0 ? Number(lucroLiquido) : programa.lucroLiquidoEstimado;
  const estimativa = programa.estimativa ? estimarAnalista(programa, lucro) : null;
  const integral = estimativa ?? programa.analista;

  const diasAno = programa.diasNoAno ?? diasDoAno(programa.ano);
  const dias =
    diasTrabalhados === "" || diasTrabalhados === undefined || diasTrabalhados === null
      ? diasAno
      : Math.min(Math.max(Number(diasTrabalhados) || 0, 0), diasAno);
  const numeroFaltas = Math.min(Math.max(Number(faltas) || 0, 0), regras.maximoFaltas);
  const fator = (dias / diasAno) * (1 - numeroFaltas * regras.reducaoPorFalta);

  const linear = arredondar(integral.linear * fator);
  const variavel = arredondar(integral.variavel * fator);

  return {
    ano: programa.ano,
    pagamento: programa.pagamento,
    estimativa,
    integral: { linear: integral.linear, variavel: integral.variavel },
    dias,
    diasAno,
    faltas: numeroFaltas,
    linear,
    variavel,
    total: arredondar(linear + variavel),
  };
}

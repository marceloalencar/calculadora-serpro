import { tabelaVigente } from "@/data/tributos";

// Arredonda nos centavos como na conta decimal: o 1e-6 corrige erros de
// ponto flutuante em empates (ex.: 4.864,60 × 27,5% = 1.337,765, que em
// ponto flutuante é 1.337,7649999...).
const arredondar = (valor) => Math.round(valor * 100 + 1e-6) / 100;
// Trunca nos centavos (+1e-9 evita erros de ponto flutuante, ex.: 0.29*100)
const truncar = (valor) => Math.floor(valor * 100 + 1e-9) / 100;

/**
 * INSS progressivo: soma da alíquota de cada faixa aplicada sobre a
 * parcela do salário de contribuição dentro dela, limitado ao teto.
 * O valor de cada faixa é truncado nos centavos, como na folha do Serpro
 * (teto: R$ 988,07 no contracheque, R$ 988,09 se arredondado).
 */
export function calcularINSS(salarioContribuicao, tabela = tabelaVigente()) {
  const base = Math.min(Math.max(salarioContribuicao, 0), tabela.inss.teto);
  let anterior = 0;
  let total = 0;
  const faixas = [];

  for (const faixa of tabela.inss.faixas) {
    if (base <= anterior) break;
    const parcela = Math.min(base, faixa.ate) - anterior;
    const valor = truncar(parcela * faixa.aliquota);
    faixas.push({ aliquota: faixa.aliquota, parcela, valor });
    total += valor;
    anterior = faixa.ate;
  }

  total = arredondar(total);
  return {
    base,
    valor: total,
    aliquotaEfetiva: base > 0 ? total / base : 0,
    faixas,
  };
}

/**
 * IRRF mensal:
 *  1. base = rendimentos - deduções (INSS + dependentes + previdência
 *     complementar + pensão), ou rendimentos - desconto simplificado,
 *     o que for mais vantajoso;
 *  2. imposto pela tabela progressiva;
 *  3. redução da Lei 15.270/2025, calculada sobre os rendimentos
 *     tributáveis (antes das deduções), limitada ao imposto.
 */
export function calcularIRRF(
  {
    rendimentos,
    inss = 0,
    dependentes = 0,
    previdenciaComplementar = 0,
    pensaoAlimenticia = 0,
    // O desconto simplificado não vale no 13º (tributação exclusiva)
    permitirSimplificado = true,
  },
  tabela = tabelaVigente()
) {
  const { irrf } = tabela;

  const deducaoDependentes = dependentes * irrf.deducaoDependente;
  const deducoesLegais =
    inss + deducaoDependentes + previdenciaComplementar + pensaoAlimenticia;
  const usouSimplificado =
    permitirSimplificado && irrf.descontoSimplificado > deducoesLegais;
  const deducoes = usouSimplificado ? irrf.descontoSimplificado : deducoesLegais;

  const base = Math.max(rendimentos - deducoes, 0);
  const faixa = irrf.faixas.find((f) => base <= f.ate);
  const impostoTabela = Math.max(
    arredondar(base * faixa.aliquota - faixa.deducao),
    0
  );

  const reducao = calcularReducao(rendimentos, impostoTabela, irrf.reducao);
  const valor = arredondar(Math.max(impostoTabela - reducao, 0));

  return {
    base: arredondar(base),
    deducoes: arredondar(deducoes),
    deducaoDependentes: arredondar(deducaoDependentes),
    usouSimplificado,
    aliquota: faixa.aliquota,
    parcelaDeduzir: faixa.deducao,
    impostoTabela,
    reducao,
    valor,
    aliquotaEfetiva: rendimentos > 0 ? valor / rendimentos : 0,
  };
}

function calcularReducao(rendimentos, imposto, regra) {
  if (!regra || imposto <= 0) return 0;
  let reducao = 0;
  if (rendimentos <= regra.limiteIsencao) {
    reducao = regra.reducaoMaximaIsencao;
  } else if (rendimentos <= regra.limiteReducao) {
    reducao = regra.constante - regra.fator * rendimentos;
  }
  return arredondar(Math.min(Math.max(reducao, 0), imposto));
}

/**
 * IRRF sobre PLR: tributação exclusiva na fonte pela tabela anual da PLR,
 * sobre o total recebido no ano, sem deduções. Não se soma ao salário.
 */
export function calcularIRPLR(valor, tabela = tabelaVigente()) {
  const faixa = tabela.plr.faixas.find((f) => valor <= f.ate);
  const imposto = arredondar(Math.max(valor * faixa.aliquota - faixa.deducao, 0));
  return { base: arredondar(valor), aliquota: faixa.aliquota, parcelaDeduzir: faixa.deducao, valor: imposto };
}

// FGTS truncado nos centavos, como no contracheque do 13º de 2026
// (8% de 7.096,19 = 567,6952 → 567,69).
export function calcularFGTS(remuneracao, tabela = tabelaVigente()) {
  return truncar(remuneracao * tabela.fgts);
}

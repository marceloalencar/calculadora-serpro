import { arredondarFolha, valorDiario } from "@/util/arredondamento";

/**
 * Férias, conforme contracheques do Serpro (Analista 102-A, 2025 e 2026).
 *
 * Valor do dia = remuneração fixa (salário + GHA + GFE + GFC) / 30.
 *
 * Mês anterior às férias (adiantamento), sobre "dias do período"
 * (dias de gozo + dias vendidos):
 *   - 1/3 constitucional = (remuneração + média de HE) / 30 × dias / 3
 *   - abono pecuniário   = (remuneração + média de HE) / 30 × dias vendidos
 *   - reflexo das HE     = média de HE / 30 × dias
 *   Ex.: 15 dias + 10 vendidos, média 265,09: 3.624,13, 4.348,96 e 220,91.
 *
 * Mês das férias: "SALARIO FERIAS" = remuneração / 30 × dias de gozo no
 * mês, retirado da linha de salário (o bruto do mês não muda).
 * Ex.: 15 dias = 6.390,89; 5 dias = 2.130,30.
 */
export function calcularFerias({
  remuneracao,
  diasNoMes = 0,
  diasPeriodo = 0,
  diasVendidos = 0,
  mediaHorasExtras = 0,
}) {
  const dias = limitar(diasNoMes, 30);
  const vendidos = limitar(diasVendidos, 10);
  const periodo = limitar(diasPeriodo, 30) + vendidos;
  const media = Math.max(Number(mediaHorasExtras) || 0, 0);

  const salarioFerias = dias > 0 ? arredondarFolha(valorDiario(remuneracao) * dias) : 0;

  const baseAdiantamento = remuneracao + media;
  const terco =
    periodo > 0 ? arredondarFolha((valorDiario(baseAdiantamento) * periodo) / 3) : 0;
  const abono =
    vendidos > 0 ? arredondarFolha(valorDiario(baseAdiantamento) * vendidos) : 0;
  const reflexo =
    periodo > 0 && media > 0 ? arredondarFolha(valorDiario(media) * periodo) : 0;

  return {
    dias,
    salarioFerias,
    periodo,
    vendidos,
    media,
    baseAdiantamento,
    terco,
    abono,
    reflexo,
  };
}

function limitar(valor, maximo) {
  return Math.min(Math.max(Math.floor(Number(valor) || 0), 0), maximo);
}

/**
 * Retira o salário de férias das verbas fixas do mês, na ordem em que
 * aparecem no contracheque (primeiro do salário).
 */
export function descontarDiasDeFerias(verbas, salarioFerias) {
  let restante = salarioFerias;
  const resultado = {};
  for (const [chave, valor] of Object.entries(verbas)) {
    const retirado = Math.min(valor, restante);
    resultado[chave] = arredondarFolha(valor - retirado);
    restante = arredondarFolha(restante - retirado);
  }
  return resultado;
}

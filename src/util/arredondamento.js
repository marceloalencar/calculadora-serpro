/** Arredondamento comum nos centavos. */
export const arredondar = (valor) => Math.round(valor * 100) / 100;

/**
 * Arredondamento da folha do Serpro: empate exato no meio centavo vai para
 * o centavo PAR (arredondamento bancário); os demais casos, para o mais
 * próximo. Confere com todos os empates vistos nos contracheques:
 *   4,995 → 5,00 e 5,045 → 5,04 (odontológico de 2024 e 2025)
 *   5.496,785 → 5.496,78 e 6.142,815 → 6.142,82 (1ª parcela do 13º)
 *   429,035 → 429,04 (IR de 09/2026)
 * O ruído do ponto flutuante é descartado antes (6.390,895 vira
 * 6.390,89500000000043655 em binário, mas é um empate).
 */
export function arredondarFolha(valor) {
  const centavos = Math.round(valor * 100 * 1e6) / 1e6;
  const piso = Math.floor(centavos);
  const resto = centavos - piso;
  let inteiro;
  if (Math.abs(resto - 0.5) < 1e-6) inteiro = piso % 2 === 0 ? piso : piso + 1;
  else inteiro = Math.round(centavos);
  const resultado = inteiro / 100;
  return resultado === 0 ? 0 : resultado; // evita -0
}

/**
 * Valor de um dia (remuneração ÷ 30) truncado em 4 casas decimais, como a
 * folha faz nas férias: 12.781,79 ÷ 30 = 426,0596 → × 15 = 6.390,894 →
 * 6.390,89 (com o valor exato, 6.390,895 iria para 6.390,90).
 */
export const valorDiario = (remuneracao) =>
  Math.floor((remuneracao / 30) * 1e4 + 1e-7) / 1e4;

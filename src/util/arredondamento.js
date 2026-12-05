/** Arredondamento comum nos centavos. */
export const arredondar = (valor) => Math.round(valor * 100) / 100;

/**
 * Arredondamento da folha do Serpro para férias e 13º: empate exato no meio
 * centavo vai para baixo (5.496,785 → 5.496,78; 6.390,895 → 6.390,89), os
 * demais casos como no arredondamento comum (2.130,298 → 2.130,30).
 */
export function arredondarFolha(valor) {
  const resultado = Math.ceil(valor * 100 - 0.5 - 1e-7) / 100;
  return resultado === 0 ? 0 : resultado; // evita -0
}

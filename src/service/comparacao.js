const arredondar = (valor) => Math.round(valor * 100) / 100;

function linha(rotulo, valor1, valor2, tipo) {
  const diferenca = arredondar(valor2 - valor1);
  return {
    rotulo,
    tipo,
    valor1,
    valor2,
    diferenca,
    percentual: valor1 !== 0 ? diferenca / valor1 : null,
  };
}

// Junta os itens das duas simulações pelo rótulo, mantendo a ordem em que
// aparecem (primeiro os da simulação 1, depois os que só existem na 2).
function juntarItens(itens1, itens2, tipo) {
  const rotulos = [...new Set([...itens1, ...itens2].map((i) => i.rotulo))];
  const valor = (itens, rotulo) =>
    itens.find((i) => i.rotulo === rotulo)?.valor ?? 0;
  return rotulos.map((rotulo) =>
    linha(rotulo, valor(itens1, rotulo), valor(itens2, rotulo), tipo)
  );
}

/**
 * Compara dois resultados de PGCS.calculate, verba a verba.
 * Diferença = simulação 2 − simulação 1.
 */
export function compararSimulacoes(resultado1, resultado2) {
  const d1 = resultado1.detalhamento;
  const d2 = resultado2.detalhamento;
  const v1 = resultado1.valores;
  const v2 = resultado2.valores;

  return {
    proventos: juntarItens(d1.proventos, d2.proventos, "provento"),
    descontos: juntarItens(d1.descontos, d2.descontos, "desconto"),
    totais: [
      linha("Bruto", v1.bruto, v2.bruto, "provento"),
      linha("Descontos", v1.descontos, v2.descontos, "desconto"),
      linha("Líquido", v1.liquido, v2.liquido, "total"),
      linha("Alimentação (cartão)", v1.alimentacao, v2.alimentacao, "total"),
      linha("FGTS (depositado pela empresa)", v1.fgts, v2.fgts, "info"),
    ],
    liquido: linha("Líquido", v1.liquido, v2.liquido, "total"),
  };
}

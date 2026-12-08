import * as dados from "@/data/serpros";

export class Serpros {
  calculate({
    idadeSerpros,
    percentualSerpros,
    salarioContribuicao,
    vrs = dados.vrs,
    riscoSuspenso = dados.riscoSuspensoEm(),
  }) {
    const index = this._parseIndex(idadeSerpros);
    const percentual = Math.min(
      Math.max(percentualSerpros || 0, 0),
      dados.percentualVariavelMaximo
    );

    const contribuicaoBasica = salarioContribuicao * dados.percentualBasico;
    const contribuicaoVariavel = Math.max(
      (salarioContribuicao - dados.multiploVrsVariavel * vrs) *
        (percentual / 100),
      0
    );
    const contribuicaoRisco = riscoSuspenso
      ? 0
      : salarioContribuicao * (dados.taxaRiscoPG[index] / 100) +
        Math.max(salarioContribuicao - dados.multiploVrsRisco * vrs, 0) *
          (dados.taxaRiscoPA[index] / 100);

    return {
      contribuicaoBasica,
      contribuicaoVariavel,
      contribuicaoRisco,
      desconto: contribuicaoBasica + contribuicaoVariavel + contribuicaoRisco,
    };
  }

  _parseIndex(idade) {
    return Math.min(Math.max(idade - 18, 0), dados.taxaRiscoPA.length - 1);
  }
}

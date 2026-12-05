import * as dados from "@/data/plano-saude";

const arredondar = (valor) => Math.round(valor * 100) / 100;

export class PlanoSaude {
  constructor() {
    this.faixas = dados.faixasEtarias;
    this.odontologico = dados.odontologico;
  }

  /**
   * Desconto do plano de saúde do titular:
   * max(mensalidade da faixa etária − participação do Serpro, mínimo),
   * com as tabelas vigentes na competência.
   */
  calculate({ nivel, idade, competencia }) {
    const tabelas = dados.tabelasPlano(competencia);
    const grupo =
      tabelas.participacao.grupos.find((g) => Number(nivel) <= g.ateNivel) ??
      tabelas.participacao.grupos[tabelas.participacao.grupos.length - 1];
    const mensalidade = tabelas.mensalidade.valores[this._parseFaixa(idade)];

    return {
      tabelas,
      mensalidade,
      participacao: grupo.participacao,
      minimo: grupo.minimo,
      desconto: arredondar(
        Math.max(mensalidade - grupo.participacao, grupo.minimo)
      ),
    };
  }

  _parseFaixa(idade) {
    const faixa = Math.min(Math.ceil((Number(idade) - 18) / 5), 9);
    return Math.max(faixa, 0);
  }
}

import * as dados from "@/data/plano-saude";

const arredondar = (valor) => Math.round(valor * 100) / 100;

export class PlanoSaude {
  constructor() {
    this.faixas = dados.faixasEtarias;
    this.odontologico = dados.odontologico;
  }

  /**
   * Desconto do plano de saúde: soma, para cada pessoa (titular e
   * dependentes), de max(mensalidade − participação do Serpro, mínimo).
   */
  calculate({ nivel, idades, competencia }) {
    const tabelas = dados.tabelasPlano(competencia);
    const grupo =
      tabelas.participacao.grupos.find((g) => Number(nivel) <= g.ateNivel) ??
      tabelas.participacao.grupos[tabelas.participacao.grupos.length - 1];

    const pessoas = idades.map((idade, i) => {
      const faixa = this._parseFaixa(idade);
      const mensalidade = tabelas.mensalidade.valores[faixa];
      return {
        titular: i === 0,
        idade: Number(idade),
        faixa: this.faixas[faixa],
        mensalidade,
        participacao: grupo.participacao,
        desconto: arredondar(
          Math.max(mensalidade - grupo.participacao, grupo.minimo)
        ),
      };
    });

    return {
      pessoas,
      tabelas,
      participacao: grupo.participacao,
      minimo: grupo.minimo,
      desconto: arredondar(pessoas.reduce((t, p) => t + p.desconto, 0)),
    };
  }

  _parseFaixa(idade) {
    const faixa = Math.min(Math.ceil((Number(idade) - 18) / 5), 9);
    return Math.max(faixa, 0);
  }
}

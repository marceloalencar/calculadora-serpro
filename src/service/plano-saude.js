import * as dados from "@/data/plano-saude";

export class PlanoSaude {
  constructor() {
    this.faixas = dados.faixasEtarias;
    this.odontologico = dados.odontologico;
  }

  calculate({ nivel, idade }) {
    const grupo = Number(nivel) < dados.nivelInicioGrupo1 ? 0 : 1;
    const participacao = dados.participacaoEmpresa[grupo];
    const mensalidade = dados.mensalidades[this._parseFaixa(idade)];

    return {
      mensalidade,
      participacao,
      desconto: Math.max(
        mensalidade - participacao,
        dados.mensalidadeMinima[grupo]
      ),
    };
  }

  _parseFaixa(idade) {
    const faixa = Math.min(Math.ceil((idade - 18) / 5), 9);
    return Math.max(faixa, 0);
  }
}

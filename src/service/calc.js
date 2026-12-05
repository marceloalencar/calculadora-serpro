import * as pgcs from "@/data/pgcs";

export class Calculadora {
  constructor() {
    this.p_alimentacao = pgcs.participacaoAlimentacao;
    this.p_gratificacao = pgcs.gratificacoes;
  }

  calcularBase(tabelaSalarial, nivel, degrau) {
    return tabelaSalarial[nivel][degrau];
  }

  calcularGratificacao(classe, base) {
    return base * this.p_gratificacao[classe];
  }

  calcularDeducaoAlimentacao(alimentacao) {
    return alimentacao * this.p_alimentacao;
  }

  aplicarReajuste(valor, percentual) {
    return valor * (1 + percentual / 100);
  }
}

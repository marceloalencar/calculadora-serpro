import * as pgcs from "@/data/pgcs";

export class Calculadora {
  constructor() {
    this.alimentacao = pgcs.alimentacao.valor;
    this.p_alimentacao = pgcs.alimentacao.participacao;
    this.p_gratificacao = pgcs.gratificacoes;
  }

  calcularBase(nivelAtual, degrauAtual) {
    return pgcs.tabelaSalarial[nivelAtual][degrauAtual];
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

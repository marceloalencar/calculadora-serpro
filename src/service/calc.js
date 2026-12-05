import * as pgcs from "@/data/pgcs";

export class Calculadora {
  constructor() {
    this.alimentacao = pgcs.alimentacao.valor;
    this.p_alimentacao = pgcs.alimentacao.participacao;
    this.p_gratificacao = pgcs.gratificacoes;
    this.p_fgts = 0.08;

    //IRPF
    this.inss = 988.07; // teto 2026 (R$ 8.475,55)
    this.alicotaIR = 0.275;
    this.baseDeducao = 908.73; // parcela a deduzir 27,5% (tabela desde 05/2025)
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

  /** IRPF **/
  calcularIRPF(totalBruto, desconto=0) {
    let result = totalBruto - this.inss -desconto;
    result *= this.alicotaIR;
    result -= this.baseDeducao;

    return result;
  }

  calcularFGTS(totalBruto) {
    return totalBruto * this.p_fgts;
  }

  aplicarReajuste(valor, percentual) {
    return valor * (1 + percentual / 100);
  }
}

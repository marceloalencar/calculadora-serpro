import { Calculadora } from "./calc";
import { PlanoSaude } from "./plano-saude";
import { Serpros } from "./serpros";
import * as dados from "@/data/pgcs";
import { calcularFGTS, calcularINSS, calcularIRRF } from "./tributos";
import { tabelaVigente } from "@/data/tributos";

export class PGCS {
  constructor() {
    this.niveis = Object.keys(dados.tabelaSalarial).map(Number);
    this.degraus = dados.degraus;
    this.gratificaoes = Object.keys(dados.gratificacoes);
    this.gfe = dados.gfe;
    this.gfc = dados.gfc;

    this.calculadora = new Calculadora();
    this.planoSaude = new PlanoSaude();
    this.serpros = new Serpros();
  }

  calculate({
    nivel,
    classe,
    degrau,
    gfeIndex = 0,
    gfcIndex = 0,
    reajuste,
    idade,
    percentualSerpros,
    idadeSerpros,
    checkAlimentacao,
    checkOdontologico,
    dependentes = 0,
  }) {
    let base = this.calculadora.calcularBase(nivel, degrau);
    let gratificao = this.calculadora.calcularGratificacao(classe, base);
    let gfe = this.gfe[gfeIndex];
    let gfc = this.gfc[gfcIndex];
    let decontoPlanoSaude = 0;
    let descontoOdontologico = 0;
    let descontoSerpros = 0.0;
    let alimentacao = 0;
    let deducaoAlimentacao = 0.0;

    //alimentacao
    if (checkAlimentacao) {
      alimentacao = this.calculadora.alimentacao;
      deducaoAlimentacao =
        this.calculadora.calcularDeducaoAlimentacao(alimentacao);
    }

    //Plano saude
    if (idade) {
      const dadosPlano = this.planoSaude.calculate({ idade, nivel });
      decontoPlanoSaude = dadosPlano.desconto;
    }

    //Plano odontologico
    if (checkOdontologico) {
      descontoOdontologico = this.planoSaude.odontologico;
    }

    //REAJUSTE
    if (reajuste) {
      base = this.calculadora.aplicarReajuste(base, reajuste);
      alimentacao = this.calculadora.aplicarReajuste(alimentacao, reajuste);
      gfe = this.calculadora.aplicarReajuste(gfe, reajuste);
      gfc = this.calculadora.aplicarReajuste(gfc, reajuste);
      gratificao = this.calculadora.calcularGratificacao(classe, base);
    }

    //SERPROS
    if (idadeSerpros) {
      const salarioContribuicao = base + gratificao + gfe + gfc;
      const dadosSerpros = this.serpros.calculate({idadeSerpros, percentualSerpros, salarioContribuicao});
      descontoSerpros = dadosSerpros.desconto;
    }

    const gratificacaoPerc = this.calculadora.p_gratificacao[classe];
    const totalBruto = base + gratificao + gfe + gfc;
    const tabela = tabelaVigente();

    const fgts = calcularFGTS(totalBruto, tabela);

    //DEDUCOES
    const dadosInss = calcularINSS(totalBruto, tabela);
    const inss = dadosInss.valor;
    const dadosIrrf = calcularIRRF(
      {
        rendimentos: totalBruto,
        inss,
        dependentes: Number(dependentes) || 0,
        previdenciaComplementar: descontoSerpros,
      },
      tabela
    );
    const irpf = dadosIrrf.valor;
    const totalDeducoes =
      irpf +
      deducaoAlimentacao +
      inss +
      decontoPlanoSaude +
      descontoOdontologico +
      descontoSerpros;

    const liquido = totalBruto - totalDeducoes;

    return {
      remuneracao: {
        base: this._formatNumber(base),
        liquido: this._formatNumber(liquido),
        gratificao: this._formatNumber(gratificao),
        gratificacaoPerc: gratificacaoPerc * 100,
        gfe: this._formatNumber(gfe),
        gfeIndex: gfeIndex,
        gfc: this._formatNumber(gfc),
        gfcIndex: gfcIndex,
        resumo: this._formatNumber(totalBruto),
      },

      deducoes: {
        irpf: this._formatNumber(irpf),
        deducaoAlimentacao: this._formatNumber(deducaoAlimentacao),
        inss: this._formatNumber(inss),
        planoSaude: this._formatNumber(decontoPlanoSaude),
        planoOdontologico: this._formatNumber(descontoOdontologico),
        serpros: this._formatNumber(descontoSerpros),
        resumo: this._formatNumber(totalDeducoes),
        baseInss: this._formatNumber(dadosInss.base),
        baseIrpf: this._formatNumber(dadosIrrf.base),
        aliquotaIrpf: (dadosIrrf.aliquota * 100).toLocaleString("pt-BR", { maximumFractionDigits: 2 }),
        aliquotaEfetivaIrpf: this._formatNumber(dadosIrrf.aliquotaEfetiva * 100),
        reducaoIrpf: this._formatNumber(dadosIrrf.reducao),
      },

      outros: {
        alimentacao: this._formatNumber(alimentacao),
        fgts: this._formatNumber(fgts),
        fgtsPerc: tabela.fgts * 100,
      },

      totais: this._formatNumber(liquido + alimentacao),
      vigenciaTributos: tabela.descricao,
    };
  }

  _formatNumber(value) {
    const options = { minimumFractionDigits: 2, maximumFractionDigits: 2 };
    return value.toLocaleString("pt-BR", options);
  }
}

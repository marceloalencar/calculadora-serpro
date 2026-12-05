import { Calculadora } from "./calc";
import { PlanoSaude } from "./plano-saude";
import { Serpros } from "./serpros";
import * as dados from "@/data/pgcs";
import { calcularFGTS, calcularINSS, calcularIRRF } from "./tributos";
import { tabelaVigente } from "@/data/tributos";

const arredondar = (valor) => Math.round(valor * 100) / 100;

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
    let gfe = this.gfe[gfeIndex];
    let gfc = this.gfc[gfcIndex];
    let alimentacao = 0;
    let deducaoAlimentacao = 0;
    let decontoPlanoSaude = 0;
    let dadosPlano = null;
    let descontoOdontologico = 0;
    let dadosSerpros = null;
    let descontoSerpros = 0;

    if (checkAlimentacao) {
      alimentacao = this.calculadora.alimentacao;
    }

    //REAJUSTE
    if (reajuste) {
      base = this.calculadora.aplicarReajuste(base, reajuste);
      alimentacao = this.calculadora.aplicarReajuste(alimentacao, reajuste);
      gfe = this.calculadora.aplicarReajuste(gfe, reajuste);
      gfc = this.calculadora.aplicarReajuste(gfc, reajuste);
    }
    base = arredondar(base);
    gfe = arredondar(gfe);
    gfc = arredondar(gfc);
    alimentacao = arredondar(alimentacao);
    const gratificao = arredondar(
      this.calculadora.calcularGratificacao(classe, base)
    );

    if (checkAlimentacao) {
      deducaoAlimentacao = arredondar(
        this.calculadora.calcularDeducaoAlimentacao(alimentacao)
      );
    }

    //Plano saude
    if (idade) {
      dadosPlano = this.planoSaude.calculate({ idade, nivel });
      decontoPlanoSaude = arredondar(dadosPlano.desconto);
    }

    //Plano odontologico
    if (checkOdontologico) {
      descontoOdontologico = this.planoSaude.odontologico;
    }

    const totalBruto = arredondar(base + gratificao + gfe + gfc);

    //SERPROS
    if (idadeSerpros) {
      // Cada contribuição é arredondada nos centavos, como no contracheque
      const calculo = this.serpros.calculate({
        idadeSerpros,
        percentualSerpros,
        salarioContribuicao: totalBruto,
      });
      dadosSerpros = {
        contribuicaoBasica: arredondar(calculo.contribuicaoBasica),
        contribuicaoVariavel: arredondar(calculo.contribuicaoVariavel),
        contribuicaoRisco: arredondar(calculo.contribuicaoRisco),
      };
      descontoSerpros = arredondar(
        dadosSerpros.contribuicaoBasica +
          dadosSerpros.contribuicaoVariavel +
          dadosSerpros.contribuicaoRisco
      );
    }

    //TRIBUTOS
    const tabela = tabelaVigente();
    const fgts = calcularFGTS(totalBruto, tabela);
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

    const totalDeducoes = arredondar(
      irpf +
      inss +
      deducaoAlimentacao +
      decontoPlanoSaude +
      descontoOdontologico +
      descontoSerpros
    );

    const liquido = arredondar(totalBruto - totalDeducoes);
    const gratificacaoPerc = this.calculadora.p_gratificacao[classe];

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
        aliquotaIrpf: (dadosIrrf.aliquota * 100).toLocaleString("pt-BR", {
          maximumFractionDigits: 2,
        }),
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

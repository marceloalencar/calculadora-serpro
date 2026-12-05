import { Calculadora } from "./calc";
import { PlanoSaude } from "./plano-saude";
import { Serpros } from "./serpros";
import * as dados from "@/data/pgcs";
import { calcularFGTS, calcularINSS, calcularIRRF } from "./tributos";
import { dadosDoPeriodo, periodos } from "@/data/periodos";
import { formatarNumero, formatarPercentual } from "@/util/formato";
import { calcularHoraExtra, formatarMinutos } from "./hora-extra";

const arredondar = (valor) => Math.round(valor * 100) / 100;

export class PGCS {
  constructor() {
    const { carreira } = dadosDoPeriodo();
    this.niveis = Object.keys(carreira.tabelaSalarial).map(Number);
    this.degraus = dados.degraus;
    this.gratificaoes = Object.keys(dados.gratificacoes);
    this.gfe = carreira.gfe;
    this.gfc = carreira.gfc;
    this.periodos = periodos;
    this.percentualSindicatoPadrao = dados.sindicato.percentual;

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
    idadesDependentesPlano = [],
    percentualSerpros,
    idadeSerpros,
    checkAlimentacao,
    pessoasOdontologico = 0,
    dependentes = 0,
    checkSindicato = false,
    percentualSindicato = dados.sindicato.percentual,
    outrosDescontos = 0,
    minutosHoraExtra50 = 0,
    minutosHoraExtra100 = 0,
    periodo,
  }) {
    const {
      periodo: dadosPeriodo,
      carreira,
      tributos: tabela,
      vrs,
    } = dadosDoPeriodo(periodo);

    let base = this.calculadora.calcularBase(carreira.tabelaSalarial, nivel, degrau);
    let gfe = carreira.gfe[gfeIndex] ?? 0;
    let gfc = carreira.gfc[gfcIndex] ?? 0;
    let alimentacao = 0;
    let deducaoAlimentacao = 0;
    let decontoPlanoSaude = 0;
    let dadosPlano = null;
    let descontoOdontologico = 0;
    let dadosSerpros = null;
    let descontoSerpros = 0;

    if (checkAlimentacao) {
      alimentacao = carreira.alimentacao;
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
    if (idade !== undefined && idade !== "") {
      dadosPlano = this.planoSaude.calculate({
        nivel,
        idades: [idade, ...idadesDependentesPlano],
        competencia: dadosPeriodo.inicio,
      });
      decontoPlanoSaude = dadosPlano.desconto;
    }

    //Plano odontologico
    const pessoasOdonto = Math.max(Math.floor(Number(pessoasOdontologico) || 0), 0);
    if (pessoasOdonto > 0) {
      descontoOdontologico = arredondar(
        this.planoSaude.odontologico * pessoasOdonto
      );
    }

    // Remuneração fixa: base do Serpros e do valor da hora extra
    const remuneracaoFixa = arredondar(base + gratificao + gfe + gfc);

    //HORAS EXTRAS
    const minutosPorAdicional = {
      minutosHoraExtra50,
      minutosHoraExtra100,
    };
    const horasExtras = dados.horaExtra.adicionais
      .map(({ chave, percentual }) =>
        calcularHoraExtra({
          remuneracao: remuneracaoFixa,
          minutos: minutosPorAdicional[chave],
          percentual,
        })
      )
      .filter((he) => he.valor > 0);
    const totalHorasExtras = arredondar(
      horasExtras.reduce((t, he) => t + he.valor, 0)
    );

    // Bruto tributável (INSS, IR e FGTS incidem também sobre horas extras)
    const totalBruto = arredondar(remuneracaoFixa + totalHorasExtras);

    //SERPROS
    if (idadeSerpros) {
      // Cada contribuição é arredondada nos centavos, como no contracheque
      const calculo = this.serpros.calculate({
        idadeSerpros,
        percentualSerpros,
        salarioContribuicao: remuneracaoFixa,
        vrs,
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

    //SINDICATO
    const percSindicato = Math.max(Number(percentualSindicato) || 0, 0);
    const descontoSindicato = checkSindicato
      ? arredondar(base * (percSindicato / 100))
      : 0;

    //OUTROS (consignado etc.)
    const descontoOutros = arredondar(Math.max(Number(outrosDescontos) || 0, 0));

    //TRIBUTOS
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
      descontoSerpros +
      descontoSindicato +
      descontoOutros
    );

    const liquido = arredondar(totalBruto - totalDeducoes);
    const gratificacaoPerc = this.calculadora.p_gratificacao[classe];
    const f = formatarNumero;

    const detalhamento = {
      proventos: [
        { rotulo: "Salário base", valor: base, regra: `Nível ${nivel}-${degrau}` },
        {
          rotulo: "Gratificação (GHA)",
          valor: gratificao,
          regra: `${classe}: ${formatarPercentual(gratificacaoPerc)} do salário base`,
        },
        { rotulo: "GFE", valor: gfe, regra: `Função nível ${gfeIndex}` },
        { rotulo: "GFC", valor: gfc, regra: `Função nível ${gfcIndex}` },
        ...horasExtras.map((he) => ({
          rotulo: `Hora extra ${he.percentual}%`,
          valor: he.valor,
          regra: `${formatarMinutos(he.minutos)} × R$ ${f(he.valorHoraExtra)} (hora R$ ${f(he.valorHoraNormal)} + ${he.percentual}%)`,
        })),
      ].filter((item) => item.valor > 0),

      descontos: [
        {
          rotulo: "INSS",
          valor: inss,
          regra: `Progressivo sobre R$ ${f(dadosInss.base)} (teto R$ ${f(tabela.inss.teto)})`,
        },
        {
          rotulo: "Imposto de Renda (IRRF)",
          valor: irpf,
          regra:
            `${formatarPercentual(dadosIrrf.aliquota)} sobre R$ ${f(dadosIrrf.base)} − R$ ${f(dadosIrrf.parcelaDeduzir)}` +
            (dadosIrrf.reducao > 0
              ? ` − redução Lei 15.270 R$ ${f(dadosIrrf.reducao)}`
              : ""),
        },
        dadosSerpros && {
          rotulo: "Serpros - contribuição básica",
          valor: dadosSerpros.contribuicaoBasica,
          regra: `1% de R$ ${f(remuneracaoFixa)} (sem horas extras)`,
        },
        dadosSerpros && {
          rotulo: "Serpros - contribuição variável",
          valor: dadosSerpros.contribuicaoVariavel,
          regra: `${percentualSerpros || 0}% sobre o que excede 8 VRS (8 × R$ ${f(vrs)})`,
        },
        dadosSerpros &&
          dadosSerpros.contribuicaoRisco > 0 && {
            rotulo: "Serpros - contribuição de risco",
            valor: dadosSerpros.contribuicaoRisco,
            regra: `Idade na adesão: ${idadeSerpros}`,
          },
        ...(dadosPlano
          ? dadosPlano.pessoas.map((p, i) => ({
              rotulo: p.titular
                ? "Plano de saúde (PAS) - titular"
                : `Plano de saúde (PAS) - dependente ${i}`,
              valor: p.desconto,
              regra: `${p.idade} anos: mensalidade R$ ${f(p.mensalidade)} − participação R$ ${f(p.participacao)}`,
            }))
          : []),
        pessoasOdonto > 0 && {
          rotulo: "Plano odontológico (PAS)",
          valor: descontoOdontologico,
          regra: `${pessoasOdonto} × R$ ${f(this.planoSaude.odontologico)}`,
        },
        checkAlimentacao && {
          rotulo: "Auxílio-alimentação (participação)",
          valor: deducaoAlimentacao,
          regra: `8% de R$ ${f(alimentacao)}`,
        },
        checkSindicato && {
          rotulo: "Contribuição sindical",
          valor: descontoSindicato,
          regra: `${percSindicato.toLocaleString("pt-BR")}% do salário base`,
        },
        descontoOutros > 0 && {
          rotulo: "Outros descontos",
          valor: descontoOutros,
          regra: "Consignados e outros (informado)",
        },
      ].filter(Boolean),

      informacoes: [
        { rotulo: "Base de cálculo do INSS", valor: `R$ ${f(dadosInss.base)}` },
        {
          rotulo: "Alíquota efetiva do INSS",
          valor: formatarPercentual(dadosInss.aliquotaEfetiva),
        },
        { rotulo: "Base de cálculo do IR", valor: `R$ ${f(dadosIrrf.base)}` },
        {
          rotulo: "Deduções do IR",
          valor: dadosIrrf.usouSimplificado
            ? `R$ ${f(dadosIrrf.deducoes)} (desconto simplificado)`
            : `R$ ${f(dadosIrrf.deducoes)} (INSS, Serpros e dependentes)`,
        },
        {
          rotulo: "Alíquota efetiva do IR",
          valor: formatarPercentual(dadosIrrf.aliquotaEfetiva),
        },
        { rotulo: "Auxílio-alimentação (pago à parte)", valor: `R$ ${f(alimentacao)}` },
        {
          rotulo: `FGTS (${formatarPercentual(tabela.fgts)}, depositado pela empresa)`,
          valor: `R$ ${f(fgts)}`,
        },
        { rotulo: "Período de referência", valor: dadosPeriodo.rotulo },
        { rotulo: "Tabela salarial", valor: carreira.descricao },
        { rotulo: "Tabelas de INSS e IR", valor: tabela.descricao },
        { rotulo: "VRS (Serpros)", valor: `R$ ${f(vrs)}` },
        ...(dadosPlano
          ? [
              {
                rotulo: "Plano de saúde",
                valor: `${dadosPlano.tabelas.mensalidade.descricao}; ${dadosPlano.tabelas.participacao.descricao.toLowerCase()}`,
              },
            ]
          : []),
      ],
    };

    return {
      remuneracao: {
        base: f(base),
        liquido: f(liquido),
        gratificao: f(gratificao),
        gratificacaoPerc: gratificacaoPerc * 100,
        gfe: f(gfe),
        gfeIndex: gfeIndex,
        gfc: f(gfc),
        gfcIndex: gfcIndex,
        resumo: f(totalBruto),
        horasExtras: f(totalHorasExtras),
      },

      deducoes: {
        irpf: f(irpf),
        deducaoAlimentacao: f(deducaoAlimentacao),
        inss: f(inss),
        planoSaude: f(decontoPlanoSaude),
        planoOdontologico: f(descontoOdontologico),
        serpros: f(descontoSerpros),
        sindicato: f(descontoSindicato),
        outros: f(descontoOutros),
        resumo: f(totalDeducoes),
        baseInss: f(dadosInss.base),
        baseIrpf: f(dadosIrrf.base),
        aliquotaIrpf: (dadosIrrf.aliquota * 100).toLocaleString("pt-BR", {
          maximumFractionDigits: 2,
        }),
        aliquotaEfetivaIrpf: f(dadosIrrf.aliquotaEfetiva * 100),
        reducaoIrpf: f(dadosIrrf.reducao),
      },

      outros: {
        alimentacao: f(alimentacao),
        fgts: f(fgts),
        fgtsPerc: tabela.fgts * 100,
      },

      totais: f(liquido + alimentacao),
      vigenciaTributos: tabela.descricao,
      periodo: dadosPeriodo,

      valores: {
        bruto: totalBruto,
        horasExtras: totalHorasExtras,
        descontos: totalDeducoes,
        liquido,
        alimentacao,
        recebido: liquido + alimentacao,
        fgts,
      },
      detalhamento,
    };
  }

  _formatNumber(value) {
    return formatarNumero(value);
  }
}

import { Calculadora } from "./calc";
import { PlanoSaude } from "./plano-saude";
import { Serpros } from "./serpros";
import * as dados from "@/data/pgcs";
import { calcularFGTS, calcularINSS, calcularIRRF } from "./tributos";
import { dadosDoPeriodo, periodos } from "@/data/periodos";
import { formatarNumero, formatarPercentual } from "@/util/formato";
import { calcularHoraExtra, formatarMinutos } from "./hora-extra";
import { calcularFerias, descontarDiasDeFerias } from "./ferias";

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
    retroativoMeses = 0,
    diasFerias = 0,
    diasFeriasPeriodo = 0,
    diasFeriasVendidos = 0,
    mediaHorasExtrasFerias = 0,
    // Uso interno: força outra tabela de carreira (cálculo do retroativo)
    _carreira,
  }) {
    const dadosDoMes = dadosDoPeriodo(periodo);
    const { periodo: dadosPeriodo, tributos: tabela, vrs } = dadosDoMes;
    const carreira = _carreira ?? dadosDoMes.carreira;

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

    //FÉRIAS
    const ferias = calcularFerias({
      remuneracao: remuneracaoFixa,
      diasNoMes: diasFerias,
      diasPeriodo: diasFeriasPeriodo,
      diasVendidos: diasFeriasVendidos,
      mediaHorasExtras: mediaHorasExtrasFerias,
    });
    // Verbas fixas descontado o salário de férias (dias trabalhados)
    const trabalhado = descontarDiasDeFerias(
      { base, gratificao, gfe, gfc },
      ferias.salarioFerias
    );
    // 1/3 e reflexo das HE têm IR à parte; o abono pecuniário é isento
    const tributavelFerias = arredondar(
      ferias.salarioFerias + ferias.terco + ferias.reflexo
    );
    const extrasFerias = arredondar(ferias.terco + ferias.reflexo + ferias.abono);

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

    //RETROATIVO (reajuste pago com atraso)
    const retroativo = this._calcularRetroativo({
      meses: Math.max(Math.floor(Number(retroativoMeses) || 0), 0),
      dadosDoMes,
      parametros: {
        nivel,
        classe,
        degrau,
        gfeIndex,
        gfcIndex,
        reajuste,
        percentualSerpros,
        idadeSerpros,
        checkAlimentacao,
        checkSindicato,
        percentualSindicato,
        periodo,
      },
    });
    const brutoComRetroativo = arredondar(totalBruto + retroativo.proventos);
    const brutoTotal = arredondar(brutoComRetroativo + extrasFerias);

    //TRIBUTOS
    // INSS do mês sobre a remuneração do mês; o do retroativo é a diferença
    // de cada competência. O IR incide sobre tudo no mês do pagamento.
    // Férias: o IR do salário de férias, do 1/3 e do reflexo das HE é
    // calculado à parte, e as deduções (INSS, Serpros e dependentes) entram
    // inteiras nos dois cálculos (confere com contracheque: 301,34 + 301,33).
    const fgts = calcularFGTS(
      arredondar(brutoComRetroativo + ferias.terco + ferias.reflexo),
      tabela
    );
    const dadosInss = calcularINSS(
      arredondar(totalBruto + ferias.terco + ferias.reflexo),
      tabela
    );
    const inss = arredondar(dadosInss.valor + retroativo.inss);
    const deducoesIr = {
      inss,
      dependentes: Number(dependentes) || 0,
      previdenciaComplementar: descontoSerpros + retroativo.serpros,
    };
    const dadosIrrf = calcularIRRF(
      {
        rendimentos: arredondar(brutoComRetroativo - ferias.salarioFerias),
        ...deducoesIr,
      },
      tabela
    );
    const irpf = dadosIrrf.valor;
    const dadosIrrfFerias =
      tributavelFerias > 0
        ? calcularIRRF({ rendimentos: tributavelFerias, ...deducoesIr }, tabela)
        : null;
    const irFerias = dadosIrrfFerias?.valor ?? 0;

    const totalDeducoes = arredondar(
      irpf +
      irFerias +
      inss +
      deducaoAlimentacao +
      decontoPlanoSaude +
      descontoOdontologico +
      descontoSerpros +
      descontoSindicato +
      descontoOutros +
      retroativo.serpros +
      retroativo.descontosSemTributos
    );

    const liquido = arredondar(brutoTotal - totalDeducoes);
    const gratificacaoPerc = this.calculadora.p_gratificacao[classe];
    const f = formatarNumero;

    const detalhamento = {
      proventos: [
        {
          rotulo: "Salário base",
          valor: trabalhado.base,
          regra:
            `Nível ${nivel}-${degrau}` +
            (trabalhado.base !== base ? ` (R$ ${f(base)} − salário de férias)` : ""),
        },
        {
          rotulo: "Gratificação (GHA)",
          valor: trabalhado.gratificao,
          regra: `${classe}: ${formatarPercentual(gratificacaoPerc)} do salário base`,
        },
        { rotulo: "GFE", valor: trabalhado.gfe, regra: `Função nível ${gfeIndex}` },
        { rotulo: "GFC", valor: trabalhado.gfc, regra: `Função nível ${gfcIndex}` },
        {
          rotulo: "Salário de férias",
          valor: ferias.salarioFerias,
          regra: `${ferias.dias} dias × R$ ${f(remuneracaoFixa / 30)} (remuneração ÷ 30)`,
        },
        {
          rotulo: "1/3 de férias",
          valor: ferias.terco,
          regra: `${ferias.periodo} dias × R$ ${f(ferias.baseAdiantamento / 30)} ÷ 3`,
        },
        {
          rotulo: "Abono pecuniário (dias vendidos)",
          valor: ferias.abono,
          regra: `${ferias.vendidos} dias × R$ ${f(ferias.baseAdiantamento / 30)} (isento de IR)`,
        },
        {
          rotulo: "Férias - reflexo das horas extras",
          valor: ferias.reflexo,
          regra: `${ferias.periodo} dias × média R$ ${f(ferias.media)} ÷ 30`,
        },
        ...horasExtras.map((he) => ({
          rotulo: `Hora extra ${he.percentual}%`,
          valor: he.valor,
          regra: `${formatarMinutos(he.minutos)} × R$ ${f(he.valorHoraExtra)} (hora R$ ${f(he.valorHoraNormal)} + ${he.percentual}%)`,
        })),
        ...retroativo.linhas.filter((l) => l.tipo === "provento"),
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
        dadosIrrfFerias &&
          irFerias > 0 && {
            rotulo: "IR sobre férias",
            valor: irFerias,
            regra:
              `${formatarPercentual(dadosIrrfFerias.aliquota)} sobre R$ ${f(dadosIrrfFerias.base)} − R$ ${f(dadosIrrfFerias.parcelaDeduzir)}` +
              (dadosIrrfFerias.reducao > 0
                ? ` − redução Lei 15.270 R$ ${f(dadosIrrfFerias.reducao)}`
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
        ...retroativo.linhas.filter((l) => l.tipo === "desconto"),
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
        ...(dadosIrrfFerias
          ? [
              {
                rotulo: "IR sobre férias (calculado à parte)",
                valor: `R$ ${f(irFerias)} sobre R$ ${f(tributavelFerias)} (base R$ ${f(dadosIrrfFerias.base)})`,
              },
            ]
          : []),
        { rotulo: "Auxílio-alimentação (pago à parte)", valor: `R$ ${f(alimentacao)}` },
        {
          rotulo: `FGTS (${formatarPercentual(tabela.fgts)}, depositado pela empresa)`,
          valor: `R$ ${f(fgts)}`,
        },
        { rotulo: "Período de referência", valor: dadosPeriodo.rotulo },
        { rotulo: "Tabela salarial", valor: carreira.descricao },
        { rotulo: "Tabelas de INSS e IR", valor: tabela.descricao },
        { rotulo: "VRS (Serpros)", valor: `R$ ${f(vrs)}` },
        ...(retroativo.meses > 0
          ? [
              { rotulo: "Retroativo", valor: retroativo.descricao },
              {
                rotulo: "Auxílio-alimentação retroativo (crédito à parte)",
                valor: `R$ ${f(retroativo.alimentacao)}`,
              },
            ]
          : []),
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
        resumo: f(brutoTotal),
        horasExtras: f(totalHorasExtras),
        ferias: f(extrasFerias),
        retroativo: f(retroativo.proventos),
      },

      deducoes: {
        irpf: f(irpf),
        irFerias: f(irFerias),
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
        bruto: brutoTotal,
        horasExtras: totalHorasExtras,
        ferias: extrasFerias,
        retroativo: retroativo.proventos,
        descontos: totalDeducoes,
        liquido,
        alimentacao,
        recebido: liquido + alimentacao,
        fgts,
      },
      detalhamento,
      // Valores mensais por verba, usados no cálculo do retroativo
      mensal: {
        base,
        gratificao,
        gfe,
        gfc,
        inss: dadosInss.valor,
        serprosBasica: dadosSerpros?.contribuicaoBasica ?? 0,
        serprosVariavel: dadosSerpros?.contribuicaoVariavel ?? 0,
        sindicato: descontoSindicato,
        deducaoAlimentacao,
        alimentacao,
      },
    };
  }

  /**
   * Retroativo de reajuste pago com atraso: para cada verba, a diferença
   * mensal entre o valor novo e o que estava na folha, vezes os meses.
   *
   * - Histórico: no período em que um reajuste atrasado foi implantado
   *   (10/2025), compara a tabela nova com a anterior. Confere com o
   *   contracheque de 10/2025 (5 meses, 101-A, GFE 12).
   * - Hipotético: com "Reajuste (%)" preenchido, compara o mês com e sem o
   *   reajuste. Os meses são uma estimativa: não se sabe quando o próximo
   *   acordo será assinado.
   */
  _calcularRetroativo({ meses, dadosDoMes, parametros }) {
    const vazio = {
      meses: 0,
      linhas: [],
      proventos: 0,
      inss: 0,
      serpros: 0,
      descontosSemTributos: 0,
      alimentacao: 0,
    };
    if (!meses) return vazio;

    const historico = dadosDoMes.periodo.retroativo;
    const reajuste = Number(parametros.reajuste) || 0;
    let paramsAntigo;
    let descricao;
    if (historico && dadosDoMes.carreiraAnterior) {
      paramsAntigo = { ...parametros, _carreira: dadosDoMes.carreiraAnterior };
      descricao = `${historico.descricao}: ${meses} meses`;
    } else if (reajuste > 0) {
      paramsAntigo = { ...parametros, reajuste: 0 };
      descricao = `Reajuste hipotético de ${reajuste.toLocaleString("pt-BR")}%: ${meses} meses (estimativa)`;
    } else {
      return vazio;
    }

    const novo = this.calculate(parametros).mensal;
    const antigo = this.calculate(paramsAntigo).mensal;
    const f = formatarNumero;

    const verbas = [
      ["provento", "salário", "base"],
      ["provento", "gratificação (GHA)", "gratificao"],
      ["provento", "GFE", "gfe"],
      ["provento", "GFC", "gfc"],
      ["desconto", "INSS", "inss"],
      ["desconto", "Serpros básica", "serprosBasica"],
      ["desconto", "Serpros variável", "serprosVariavel"],
      ["desconto", "sindicato", "sindicato"],
      ["desconto", "tíquete 8%", "deducaoAlimentacao"],
    ];

    const linhas = verbas
      .map(([tipo, nome, chave]) => {
        const diferenca = arredondar(novo[chave] - antigo[chave]);
        return {
          tipo,
          chave,
          rotulo: `Retroativo - ${nome}`,
          valor: arredondar(diferenca * meses),
          regra: `${meses} × R$ ${f(diferenca)} (R$ ${f(novo[chave])} − R$ ${f(antigo[chave])})`,
        };
      })
      .filter((l) => l.valor > 0);

    const soma = (filtro) =>
      arredondar(linhas.filter(filtro).reduce((t, l) => t + l.valor, 0));

    return {
      meses,
      descricao,
      linhas,
      proventos: soma((l) => l.tipo === "provento"),
      inss: soma((l) => l.chave === "inss"),
      serpros: soma((l) => l.chave.startsWith("serpros")),
      descontosSemTributos: soma(
        (l) =>
          l.tipo === "desconto" &&
          l.chave !== "inss" &&
          !l.chave.startsWith("serpros")
      ),
      alimentacao: arredondar(
        arredondar(novo.alimentacao - antigo.alimentacao) * meses
      ),
    };
  }

  _formatNumber(value) {
    return formatarNumero(value);
  }
}

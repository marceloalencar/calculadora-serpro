import { Calculadora } from "./calc";
import { PlanoSaude } from "./plano-saude";
import { Serpros } from "./serpros";
import * as dados from "@/data/pgcs";
import { calcularFGTS, calcularINSS, calcularIRPLR, calcularIRRF } from "./tributos";
import { calcularPPLR } from "./pplr";
import { dadosDoPeriodo, periodos } from "@/data/periodos";
import { formatarNumero, formatarPercentual } from "@/util/formato";
import { calcularHoraExtra, calcularSobreaviso, formatarMinutos } from "./hora-extra";
import { calcularFerias, descontarDiasDeFerias } from "./ferias";
import { arredondarFolha } from "@/util/arredondamento";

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
    this.percentuaisGts = Array.from(
      { length: dados.gts.maximoQuinquenios + 1 },
      (_, n) => n * dados.gts.percentualPorQuinquenio
    );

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
    tiquetesDezembro = false,
    pessoasOdontologico = 0,
    dependentes = 0,
    checkSindicato = false,
    cotaNegocial = true,
    percentualSindicato = dados.sindicato.percentual,
    outrosDescontos = 0,
    minutosHoraExtra50 = 0,
    minutosHoraExtra100 = 0,
    minutosSobreaviso = 0,
    periodo,
    retroativoMeses = 0,
    diasTrabalhados = "",
    diasFerias = 0,
    diasFeriasPeriodo = 0,
    diasFeriasVendidos = 0,
    mediaHorasExtrasFerias = 0,
    primeiraParcela13 = false,
    folha = "mensal",
    mediaVariaveis13 = 0,
    adiantamento13 = "",
    avos13 = "",
    pplrAno = "",
    pplrDias = "",
    pplrFaltas = "",
    pplrLucro = "",
    pplrForaDaFolha = false,
    percentualGts = 0,
    // Uso interno: força outra tabela de carreira (cálculo do retroativo)
    _carreira,
  }) {
    const dadosDoMes = dadosDoPeriodo(periodo);
    const { periodo: dadosPeriodo, tributos: tabela, vrs, riscoSuspenso } = dadosDoMes;
    const carreira = _carreira ?? dadosDoMes.carreira;

    if (folha === "decimoTerceiro") {
      return this._calcularDecimoTerceiro({
        nivel,
        classe,
        degrau,
        gfeIndex,
        gfcIndex,
        reajuste,
        percentualSerpros,
        idadeSerpros,
        dependentes,
        mediaVariaveis13,
        adiantamento13,
        avos13,
        percentualGts,
        dadosDoMes,
        carreira,
      });
    }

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

    // Mês incompleto (admissão ou desligamento): verbas × dias ÷ 30.
    // Contracheque do mês de admissão (02/2024, 12 dias): 8.230,68 × 12/30
    // = 3.292,27 e GHA 15% = 493,84. O auxílio-alimentação vem em tíquetes
    // inteiros: 24 × 12/30 = 9,6 → 10 tíquetes × 49,20 = 492,00 (8% = 39,36).
    const dias = Math.min(Math.max(Math.floor(Number(diasTrabalhados) || 30), 1), 30);
    if (dias < 30) {
      const proporcional = (valor) => arredondar((valor * dias) / 30);
      base = proporcional(base);
      gfe = proporcional(gfe);
      gfc = proporcional(gfc);
      const tiquetes = Math.round((dados.tiquetesPorMes * dias) / 30);
      alimentacao = arredondar((alimentacao * tiquetes) / dados.tiquetesPorMes);
    }
    const gratificao = arredondar(
      this.calculadora.calcularGratificacao(classe, base)
    );
    //GTS (quinquênio do PGCS): % do salário nominal do mês
    const percGts = normalizarGts(percentualGts);
    const gts = arredondar((base * percGts) / 100);

    if (checkAlimentacao) {
      deducaoAlimentacao = arredondar(
        this.calculadora.calcularDeducaoAlimentacao(alimentacao)
      );
    }
    // Tíquetes extras de dezembro (cláusula 66ª, § 6º): mais 24 tíquetes,
    // também com 8% de participação (contracheque de 12/2025: 2 × 104,68).
    const extraDezembro =
      checkAlimentacao && tiquetesDezembro
        ? arredondar((carreira.tiquete ?? alimentacao / dados.tiquetesPorMes) * dados.tiquetesPorMes)
        : 0;
    // A folha calcula os 8% sobre o total dos 48 tíquetes, numa linha só:
    // 12/2026: 2.750,88 × 8% = 220,07 (e não 2 × 110,04 = 220,08).
    const deducaoExtraDezembro =
      extraDezembro > 0
        ? arredondar(
            arredondar(
              this.calculadora.calcularDeducaoAlimentacao(alimentacao + extraDezembro)
            ) - deducaoAlimentacao
          )
        : 0;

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
        dadosDoMes.odontologico * pessoasOdonto
      );
    }

    // Remuneração fixa: base do Serpros e do valor da hora extra
    const remuneracaoFixa = arredondar(base + gratificao + gts + gfe + gfc);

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

    //SOBREAVISO
    const sobreaviso = calcularSobreaviso({
      remuneracao: remuneracaoFixa,
      minutos: minutosSobreaviso,
    });

    // Bruto tributável (INSS, IR e FGTS incidem também sobre horas extras e
    // sobreaviso)
    const totalBruto = arredondar(
      remuneracaoFixa + totalHorasExtras + sobreaviso.valor
    );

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
      { base, gratificao, gts, gfe, gfc },
      ferias.salarioFerias
    );
    // 1/3 e reflexo das HE têm IR à parte; o abono pecuniário é isento
    const tributavelFerias = arredondar(
      ferias.salarioFerias + ferias.terco + ferias.reflexo
    );
    const extrasFerias = arredondar(ferias.terco + ferias.reflexo + ferias.abono);

    //13º - 1ª PARCELA (adiantamento sem descontos)
    const parcela13 = primeiraParcela13 ? arredondarFolha(remuneracaoFixa / 2) : 0;

    //SERPROS
    if (idadeSerpros) {
      // Cada contribuição é arredondada nos centavos, como no contracheque
      const calculo = this.serpros.calculate({
        idadeSerpros,
        percentualSerpros,
        salarioContribuicao: remuneracaoFixa,
        vrs,
        riscoSuspenso,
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

    //COTA NEGOCIAL (custeio sindical do ACT): desconto único, no 2º mês
    // depois da assinatura do acordo, de 50% de um salário-dia, salvo
    // oposição do empregado (ACT 2025/2027, cláusula 69ª, § 9º).
    // Contracheque de 12/2025: 9.121,02 ÷ 30 × 50% = 152,02.
    const descontoCotaNegocial =
      cotaNegocial && dadosPeriodo.cotaNegocial ? arredondar(base / 30 / 2) : 0;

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
        percentualGts,
      },
    });
    const brutoComRetroativo = arredondar(totalBruto + retroativo.proventos);

    //PPLR (participação nos lucros): sem INSS, Serpros e FGTS; IR pela
    // tabela anual da PLR, à parte. Paga por fora da folha, entra nos
    // proventos e sai como adiantamento (não altera o líquido).
    const pplr = pplrAno
      ? calcularPPLR({
          ano: pplrAno,
          diasTrabalhados: pplrDias,
          faltas: pplrFaltas,
          // informado em R$ milhões
          lucroLiquido: Number(pplrLucro) > 0 ? Number(pplrLucro) * 1e6 : undefined,
        })
      : null;
    const totalPplr = pplr?.total ?? 0;
    const dadosIrPplr = totalPplr > 0 ? calcularIRPLR(totalPplr, tabela) : null;
    const irPplr = pplrForaDaFolha ? 0 : dadosIrPplr?.valor ?? 0;
    const adiantamentoPplr = pplrForaDaFolha ? totalPplr : 0;

    const brutoTotal = arredondar(
      brutoComRetroativo + extrasFerias + parcela13 + totalPplr
    );

    //TRIBUTOS
    // INSS do mês sobre a remuneração do mês; o do retroativo é a diferença
    // de cada competência. O IR incide sobre tudo no mês do pagamento.
    // Férias: o IR do salário de férias, do 1/3 e do reflexo das HE é
    // calculado à parte, e as deduções (INSS, Serpros e dependentes) entram
    // inteiras nos dois cálculos (confere com contracheque: 301,34 + 301,33).
    const fgts = calcularFGTS(
      arredondar(brutoComRetroativo + ferias.terco + ferias.reflexo + parcela13),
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
      irPplr +
      adiantamentoPplr +
      inss +
      deducaoAlimentacao +
      deducaoExtraDezembro +
      decontoPlanoSaude +
      descontoOdontologico +
      descontoSerpros +
      descontoSindicato +
      descontoCotaNegocial +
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
            (dias < 30 ? ` (${dias}/30 dias)` : "") +
            (trabalhado.base !== base ? ` (R$ ${f(base)} − salário de férias)` : ""),
        },
        {
          rotulo: "Gratificação (GHA)",
          valor: trabalhado.gratificao,
          regra: `${classe}: ${formatarPercentual(gratificacaoPerc)} do salário base`,
        },
        {
          rotulo: "Gratificação por tempo de serviço (GTS)",
          valor: trabalhado.gts,
          regra: regraGts(percGts),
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
        {
          rotulo: "13º salário - 1ª parcela",
          valor: parcela13,
          regra: `Metade de R$ ${f(remuneracaoFixa)}, sem descontos`,
        },
        pplr && {
          rotulo: `PPLR ${pplr.ano} - parcela linear`,
          valor: pplr.linear,
          regra: regraPplr(pplr, pplr.integral.linear, f),
        },
        pplr && {
          rotulo: `PPLR ${pplr.ano} - parcela variável`,
          valor: pplr.variavel,
          regra: regraPplr(pplr, pplr.integral.variavel, f) + " (Analista sem GFC)",
        },
        ...horasExtras.map((he) => ({
          rotulo: `Hora extra ${he.percentual}%`,
          valor: he.valor,
          regra: `${formatarMinutos(he.minutos)} × R$ ${f(he.valorHoraExtra)} (hora R$ ${f(he.valorHoraNormal)} + ${he.percentual}%)`,
        })),
        {
          rotulo: `Sobreaviso ${sobreaviso.percentual}%`,
          valor: sobreaviso.valor,
          regra: `${formatarMinutos(sobreaviso.minutos)} × R$ ${f(sobreaviso.valorHora)} (${sobreaviso.percentual}% da hora de R$ ${f(sobreaviso.valorHoraNormal)})`,
        },
        ...retroativo.linhas.filter((l) => l.tipo === "provento"),
      ].filter((item) => item && item.valor > 0),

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
          regra: `1% de R$ ${f(remuneracaoFixa)} (sem horas extras nem sobreaviso)`,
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
          regra: `${pessoasOdonto} × R$ ${f(dadosDoMes.odontologico)}`,
        },
        checkAlimentacao && {
          rotulo: "Auxílio-alimentação (participação)",
          valor: deducaoAlimentacao,
          regra: `8% de R$ ${f(alimentacao)}`,
        },
        extraDezembro > 0 && {
          rotulo: "Auxílio-alimentação extra de dezembro (participação)",
          valor: deducaoExtraDezembro,
          regra: `8% de R$ ${f(alimentacao + extraDezembro)} (48 tíquetes) − R$ ${f(deducaoAlimentacao)}`,
        },
        checkSindicato && {
          rotulo: "Contribuição sindical",
          valor: descontoSindicato,
          regra: `${percSindicato.toLocaleString("pt-BR")}% do salário base`,
        },
        descontoCotaNegocial > 0 && {
          rotulo: "Custeio sindical do ACT (cota negocial)",
          valor: descontoCotaNegocial,
          regra: `50% de um salário-dia (R$ ${f(base)} ÷ 30 ÷ 2), ${dadosPeriodo.cotaNegocial}`,
        },
        descontoOutros > 0 && {
          rotulo: "Outros descontos",
          valor: descontoOutros,
          regra: "Consignados e outros (informado)",
        },
        irPplr > 0 && {
          rotulo: "IR sobre a PPLR",
          valor: irPplr,
          regra: `Tabela anual da PLR: ${formatarPercentual(dadosIrPplr.aliquota)} sobre R$ ${f(dadosIrPplr.base)} − R$ ${f(dadosIrPplr.parcelaDeduzir)}`,
        },
        adiantamentoPplr > 0 && {
          rotulo: "PLR - adiantamento",
          valor: adiantamentoPplr,
          regra: "PPLR já paga por fora da folha",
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
        ...(pplr ? informacoesPplr(pplr, dadosIrPplr, pplrForaDaFolha, f) : []),
        { rotulo: "Auxílio-alimentação (pago à parte)", valor: `R$ ${f(alimentacao)}` },
        ...(extraDezembro > 0
          ? [{ rotulo: "Tíquetes extras de dezembro (crédito à parte)", valor: `R$ ${f(extraDezembro)}` }]
          : []),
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
      folha: "mensal",
      remuneracao: {
        base: f(base),
        liquido: f(liquido),
        gratificao: f(gratificao),
        gratificacaoPerc: gratificacaoPerc * 100,
        gts: f(gts),
        gtsPerc: percGts,
        gfe: f(gfe),
        gfeIndex: gfeIndex,
        gfc: f(gfc),
        gfcIndex: gfcIndex,
        resumo: f(brutoTotal),
        horasExtras: f(totalHorasExtras),
        sobreaviso: f(sobreaviso.valor),
        ferias: f(extrasFerias),
        parcela13: f(parcela13),
        pplr: f(totalPplr),
        retroativo: f(retroativo.proventos),
      },

      deducoes: {
        irpf: f(irpf),
        irFerias: f(irFerias),
        irPplr: f(irPplr),
        adiantamentoPplr: f(adiantamentoPplr),
        deducaoAlimentacao: f(deducaoAlimentacao + deducaoExtraDezembro),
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
        alimentacao: f(alimentacao + extraDezembro),
        fgts: f(fgts),
        fgtsPerc: tabela.fgts * 100,
      },

      vigenciaTributos: tabela.descricao,
      periodo: dadosPeriodo,

      valores: {
        bruto: brutoTotal,
        horasExtras: totalHorasExtras,
        sobreaviso: sobreaviso.valor,
        ferias: extrasFerias,
        parcela13,
        pplr: totalPplr,
        retroativo: retroativo.proventos,
        descontos: totalDeducoes,
        liquido,
        alimentacao: alimentacao + extraDezembro,
        fgts,
      },
      detalhamento,
      // Valores mensais por verba, usados no cálculo do retroativo
      mensal: {
        base,
        gratificao,
        gts,
        gfe,
        gfc,
        inss: dadosInss.valor,
        serprosBasica: dadosSerpros?.contribuicaoBasica ?? 0,
        serprosVariavel: dadosSerpros?.contribuicaoVariavel ?? 0,
        serprosRisco: dadosSerpros?.contribuicaoRisco ?? 0,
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
      ["provento", "GTS", "gts"],
      ["provento", "GFE", "gfe"],
      ["provento", "GFC", "gfc"],
      ["desconto", "INSS", "inss"],
      ["desconto", "Serpros básica", "serprosBasica"],
      ["desconto", "Serpros variável", "serprosVariavel"],
      ["desconto", "Serpros risco", "serprosRisco"],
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

  /**
   * Folha do 13º salário (2ª parcela, paga em dezembro). Confere com o
   * contracheque 13/2025 (101-A, GFE 12, Serpros 5%):
   *   13º = remuneração (salário + GHA + GFE + GFC) × avos ÷ 12
   *         + média de variáveis
   *   INSS e Serpros (básica e variável) sobre o 13º, calculados à parte
   *   IR exclusivo na fonte, sem desconto simplificado, com a redução da
   *   Lei 15.270 a partir de 2026; desconta a 1ª parcela já paga.
   * Até 03/2025 a contribuição de risco do Serpros também incidia sobre o
   * 13º (contracheque 13/2024: R$ 15,86 sobre 10/12 da remuneração).
   */
  _calcularDecimoTerceiro({
    nivel,
    classe,
    degrau,
    gfeIndex,
    gfcIndex,
    reajuste,
    percentualSerpros,
    idadeSerpros,
    dependentes,
    mediaVariaveis13,
    adiantamento13,
    avos13,
    percentualGts,
    dadosDoMes,
    carreira,
  }) {
    const { periodo: dadosPeriodo, tributos: tabela, vrs, riscoSuspenso } = dadosDoMes;
    const f = formatarNumero;

    let base = this.calculadora.calcularBase(carreira.tabelaSalarial, nivel, degrau);
    let gfe = carreira.gfe[gfeIndex] ?? 0;
    let gfc = carreira.gfc[gfcIndex] ?? 0;
    if (reajuste) {
      base = this.calculadora.aplicarReajuste(base, reajuste);
      gfe = this.calculadora.aplicarReajuste(gfe, reajuste);
      gfc = this.calculadora.aplicarReajuste(gfc, reajuste);
    }
    base = arredondar(base);
    gfe = arredondar(gfe);
    gfc = arredondar(gfc);
    const gratificao = arredondar(this.calculadora.calcularGratificacao(classe, base));
    const percGts = normalizarGts(percentualGts);
    const gts = arredondar((base * percGts) / 100);
    const remuneracaoMensal = arredondar(base + gratificao + gts + gfe + gfc);
    // Meses trabalhados no ano (15 dias ou mais contam como mês inteiro)
    const avos = Math.min(Math.max(Math.floor(Number(avos13) || 12), 1), 12);
    const remuneracao = arredondar((remuneracaoMensal * avos) / 12);
    const media = arredondar(Math.max(Number(mediaVariaveis13) || 0, 0));
    const total = arredondar(remuneracao + media);

    const adiantamentoInformado = adiantamento13 !== "" && adiantamento13 !== undefined;
    const adiantamento = adiantamentoInformado
      ? arredondar(Math.max(Number(adiantamento13) || 0, 0))
      : arredondarFolha(remuneracao / 2);

    const dadosInss = calcularINSS(total, tabela);
    const inss = dadosInss.valor;

    let dadosSerpros = null;
    let descontoSerpros = 0;
    if (idadeSerpros) {
      const calculo = this.serpros.calculate({
        idadeSerpros,
        percentualSerpros,
        salarioContribuicao: total,
        vrs,
        riscoSuspenso,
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

    const dadosIrrf = calcularIRRF(
      {
        rendimentos: total,
        inss,
        dependentes: Number(dependentes) || 0,
        previdenciaComplementar: descontoSerpros,
        permitirSimplificado: false,
      },
      tabela
    );
    const irpf = dadosIrrf.valor;

    const totalDeducoes = arredondar(irpf + inss + descontoSerpros + adiantamento);
    const liquido = arredondar(total - totalDeducoes);
    // FGTS da 2ª parcela: sobre o 13º menos o adiantamento (já depositado)
    const fgts = calcularFGTS(arredondar(total - adiantamento), tabela);

    const detalhamento = {
      proventos: [
        {
          rotulo: "13º salário",
          valor: remuneracao,
          regra: `Salário R$ ${f(base)} + GHA R$ ${f(gratificao)}` +
            (gts > 0 ? ` + GTS R$ ${f(gts)}` : "") +
            ` + GFE R$ ${f(gfe)}` +
            (gfc > 0 ? ` + GFC R$ ${f(gfc)}` : "") +
            (avos < 12 ? ` = R$ ${f(remuneracaoMensal)} × ${avos}/12` : ""),
        },
        {
          rotulo: "13º - média de variáveis",
          valor: media,
          regra: "Informado (13SAL-FREQUENCIA no contracheque)",
        },
      ].filter((item) => item.valor > 0),
      descontos: [
        {
          rotulo: "INSS sobre o 13º",
          valor: inss,
          regra: `Progressivo sobre R$ ${f(dadosInss.base)}, à parte do mês`,
        },
        {
          rotulo: "IR sobre o 13º",
          valor: irpf,
          regra:
            `${formatarPercentual(dadosIrrf.aliquota)} sobre R$ ${f(dadosIrrf.base)} − R$ ${f(dadosIrrf.parcelaDeduzir)}` +
            (dadosIrrf.reducao > 0
              ? ` − redução Lei 15.270 R$ ${f(dadosIrrf.reducao)}`
              : ""),
        },
        dadosSerpros && {
          rotulo: "Serpros - contribuição básica (13º)",
          valor: dadosSerpros.contribuicaoBasica,
          regra: `1% de R$ ${f(total)}`,
        },
        dadosSerpros && {
          rotulo: "Serpros - contribuição variável (13º)",
          valor: dadosSerpros.contribuicaoVariavel,
          regra: `${percentualSerpros || 0}% sobre o que excede 8 VRS (8 × R$ ${f(vrs)})`,
        },
        dadosSerpros && {
          rotulo: "Serpros - contribuição de risco (13º)",
          valor: dadosSerpros.contribuicaoRisco,
          regra: `Idade na adesão: ${idadeSerpros}`,
        },
        {
          rotulo: "Desconto do adiantamento (1ª parcela)",
          valor: adiantamento,
          regra: adiantamentoInformado
            ? "Informado"
            : `Metade de R$ ${f(remuneracao)} (paga antes)`,
        },
      ].filter((item) => item && item.valor > 0),
      informacoes: [
        { rotulo: "Base de cálculo do IR", valor: `R$ ${f(dadosIrrf.base)}` },
        {
          rotulo: "Deduções do IR",
          valor: `R$ ${f(dadosIrrf.deducoes)} (INSS, Serpros e dependentes; sem desconto simplificado)`,
        },
        {
          rotulo: "Alíquota efetiva do IR",
          valor: formatarPercentual(dadosIrrf.aliquotaEfetiva),
        },
        {
          rotulo: `FGTS (${formatarPercentual(tabela.fgts)}, depositado pela empresa)`,
          valor: `R$ ${f(fgts)}`,
        },
        { rotulo: "Período de referência", valor: dadosPeriodo.rotulo },
        { rotulo: "Tabela salarial", valor: carreira.descricao },
        { rotulo: "Tabelas de INSS e IR", valor: tabela.descricao },
      ],
    };

    return {
      folha: "decimoTerceiro",
      remuneracao: {
        base: f(base),
        liquido: f(liquido),
        gratificao: f(gratificao),
        gratificacaoPerc: this.calculadora.p_gratificacao[classe] * 100,
        gts: f(gts),
        gtsPerc: percGts,
        gfe: f(gfe),
        gfeIndex,
        gfc: f(gfc),
        gfcIndex,
        resumo: f(total),
        horasExtras: f(0),
        sobreaviso: f(0),
        retroativo: f(0),
        ferias: f(0),
        parcela13: f(0),
        pplr: f(0),
      },
      deducoes: {
        irpf: f(irpf),
        irFerias: f(0),
        irPplr: f(0),
        adiantamentoPplr: f(0),
        inss: f(inss),
        serpros: f(descontoSerpros),
        resumo: f(totalDeducoes),
      },
      outros: { alimentacao: f(0), fgts: f(fgts), fgtsPerc: tabela.fgts * 100 },
      vigenciaTributos: tabela.descricao,
      periodo: dadosPeriodo,
      valores: {
        bruto: total,
        horasExtras: 0,
        retroativo: 0,
        ferias: 0,
        parcela13: 0,
        pplr: 0,
        descontos: totalDeducoes,
        liquido,
        alimentacao: 0,
        fgts,
      },
      detalhamento,
    };
  }

  _formatNumber(value) {
    return formatarNumero(value);
  }
}

// GTS: múltiplo de 5%, de 0% a 35%
function normalizarGts(percentual) {
  const { percentualPorQuinquenio, maximoQuinquenios } = dados.gts;
  const quinquenios = Math.min(
    Math.max(Math.round((Number(percentual) || 0) / percentualPorQuinquenio), 0),
    maximoQuinquenios
  );
  return quinquenios * percentualPorQuinquenio;
}

// Regra da linha de GTS: quinquênios e o percentual
function regraGts(percentual) {
  const quinquenios = percentual / dados.gts.percentualPorQuinquenio;
  return (
    `${quinquenios} quinquênio${quinquenios > 1 ? "s" : ""} (${quinquenios * 5} anos): ` +
    `${percentual}% do salário nominal`
  );
}

// Regra da linha de PPLR: valor integral e proporção de dias e faltas
function regraPplr(pplr, integral, f) {
  const partes = [`Integral R$ ${f(integral)}`];
  if (pplr.dias !== pplr.diasAno) partes.push(`× ${pplr.dias}/${pplr.diasAno} dias`);
  if (pplr.faltas > 0) partes.push(`− ${pplr.faltas * 10}% (faltas)`);
  return partes.join(" ") + (pplr.estimativa ? " - estimativa" : "");
}

function informacoesPplr(pplr, dadosIr, foraDaFolha, f) {
  const linhas = [
    {
      rotulo: `PPLR ${pplr.ano}${pplr.estimativa ? " (estimativa)" : ""}`,
      valor:
        `R$ ${f(pplr.total)}, pagamento ${pplr.pagamento}. Valores do Analista sem GFC; ` +
        "com GFC a parcela variável é maior e não é publicada.",
    },
    {
      rotulo: "IR sobre a PPLR (tabela anual da PLR)",
      valor: foraDaFolha
        ? `R$ ${f(dadosIr.valor)}, retido quando a PPLR foi paga por fora da folha`
        : `R$ ${f(dadosIr.valor)}; sem INSS, Serpros e FGTS`,
    },
  ];
  if (pplr.estimativa) {
    const e = pplr.estimativa;
    linhas.push({
      rotulo: "Estimativa da PPLR",
      valor:
        `Lucro R$ ${f(e.lucroLiquido / 1e6)} mi → dividendo mínimo R$ ${f(e.dividendoMinimo / 1e6)} mi → ` +
        `valor total R$ ${f(e.valorTotal / 1e6)} mi ÷ ${Math.round(e.equivalentes)} empregados equivalentes`,
    });
  }
  return linhas;
}

import { describe, expect, it } from "vitest";
import { parametrosPadrao } from "@/data/parametros-padrao";
import { dadosDoPeriodo, periodos } from "@/data/periodos";
import { porVigencia } from "@/data/vigencia";
import { odontologicoVigente } from "@/data/plano-saude";
import { PGCS } from "@/service/pgcs";
import { calcularINSS, calcularIRRF } from "@/service/tributos";

const pgcs = new PGCS();
const calcular = (p) => pgcs.calculate({ ...parametrosPadrao, ...p });

describe("escolha da tabela por vigência", () => {
  const lista = [
    { vigencia: "2025-05", id: "a" },
    { vigencia: "2026-05", id: "c" },
    { vigencia: "2026-01", id: "b" },
  ];

  it.each([
    ["2025-05", "a"],
    ["2025-12", "a"],
    ["2026-01", "b"],
    ["2026-04", "b"],
    ["2026-05", "c"],
    ["2030-01", "c"],
    [undefined, "c"],
  ])("competência %s usa a tabela %s", (competencia, id) => {
    expect(porVigencia(lista, competencia).id).toBe(id);
  });
});

describe("tabelas de cada período", () => {
  it.each([
    ["2026-05", 9587.1, 1260.46, 1375.44, 571.7, 8475.55, true],
    ["2026-01", 9121.02, 1199.18, 1308.5, 549.13, 8475.55, true],
    ["2025-12", 9121.02, 1199.18, 1308.5, 549.13, 8157.41, false],
    ["2025-10", 9121.02, 1199.18, 1308.5, 549.13, 8157.41, false],
    // Até 09/2025 a folha ainda usava as tabelas de maio/2024
    ["2025-09", 8578.84, 1127.9, 1230.72, 549.13, 8157.41, false],
    ["2025-05", 8578.84, 1127.9, 1230.72, 549.13, 8157.41, false],
  ])(
    "%s: salário 101-A %f, GFE 12 %f, alimentação %f, VRS %f, teto INSS %f",
    (inicio, salario, gfe12, alimentacao, vrs, tetoInss, comReducao) => {
      const d = dadosDoPeriodo(inicio);
      expect(d.carreira.tabelaSalarial[101].A).toBe(salario);
      expect(d.carreira.gfe[12]).toBe(gfe12);
      expect(d.carreira.alimentacao).toBe(alimentacao);
      expect(d.vrs).toBe(vrs);
      expect(d.tributos.inss.teto).toBe(tetoInss);
      expect(Boolean(d.tributos.irrf.reducao)).toBe(comReducao);
    }
  );

  it("tabelas de 05/2025 têm todos os níveis e funções", () => {
    const { carreira } = dadosDoPeriodo("2025-10");
    expect(Object.keys(carreira.tabelaSalarial)).toHaveLength(22);
    expect(carreira.tabelaSalarial[122].B).toBe(23504.42);
    expect(carreira.gfe).toHaveLength(41);
    expect(carreira.gfc).toHaveLength(16);
    expect(carreira.gfc[15]).toBe(19386.14);
  });

  it("todo período tem rótulo e lista de mudanças", () => {
    for (const p of periodos) {
      expect(p.rotulo).toBeTruthy();
      expect(p.mudancas.length).toBeGreaterThan(0);
    }
  });
});

describe("contracheque de 04/2026 completo (101-A, período 01/2026 a 04/2026)", () => {
  const r = calcular({
    periodo: "2026-01",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    minutosHoraExtra50: 483,
    idade: 30,
    pessoasOdontologico: 2,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
    outrosDescontos: 2596.68,
  });
  const linha = (grupo, rotulo) =>
    r.detalhamento[grupo].find((l) => l.rotulo === rotulo)?.valor;

  it.each([
    ["proventos", "Salário base", 9121.02],
    ["proventos", "Gratificação (GHA)", 1368.15],
    ["proventos", "GFE", 1199.18],
    ["proventos", "Hora extra 50%", 705.68],
    ["descontos", "Auxílio-alimentação (participação)", 104.68],
    ["descontos", "Serpros - contribuição variável", 364.77],
    ["descontos", "INSS", 988.07],
    ["descontos", "Contribuição sindical", 136.82],
    ["descontos", "Imposto de Renda (IRRF)", 2095.46],
    ["descontos", "Outros descontos", 2596.68],
    ["descontos", "Plano odontológico (PAS)", 10.66],
    ["descontos", "Serpros - contribuição básica", 116.88],
    ["descontos", "Plano de saúde (PAS) - titular", 442.32],
  ])("%s: %s = %f", (grupo, rotulo, valor) => {
    expect(linha(grupo, rotulo)).toBe(valor);
  });
});

describe("hora extra de 07/2026 paga em 08/2026", () => {
  it("101-A, GFE 12, 243 min a 100% no período atual = 497,57", () => {
    const r = calcular({ nivel: 101, gfeIndex: 12, minutosHoraExtra100: 243 });
    expect(r.valores.horasExtras).toBe(497.57);
  });
});

describe("tributos de 05/2025 a 12/2025", () => {
  const { tributos } = dadosDoPeriodo("2025-05");

  it("INSS 2025 no teto (faixas truncadas; confere com contracheque de 11/2025)", () => {
    // 113,85 + 114,82 + 167,63 + 555,32
    expect(calcularINSS(9000, tributos).valor).toBe(951.62);
  });

  it("IR sem a redução da Lei 15.270: R$ 5.000 paga imposto", () => {
    const inss = calcularINSS(5000, tributos).valor;
    const ir = calcularIRRF({ rendimentos: 5000, inss }, tributos);
    expect(ir.reducao).toBe(0);
    expect(ir.valor).toBeGreaterThan(0);
  });

  it("mesma simulação: IR de 12/2025 maior que o de 01/2026 para salário baixo", () => {
    const ir = (inicio) =>
      calcularIRRF(
        { rendimentos: 6000, inss: calcularINSS(6000, dadosDoPeriodo(inicio).tributos).valor },
        dadosDoPeriodo(inicio).tributos
      ).valor;
    expect(ir("2025-05")).toBeGreaterThan(ir("2026-01"));
  });
});

describe("contracheque de 11/2025 (101-A, período 10/2025 a 11/2025)", () => {
  const r = calcular({
    periodo: "2025-10",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    idade: 29,
    idadesDependentesPlano: [27],
    pessoasOdontologico: 2,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
    // Consignado 2.596,68 + participação em consulta médica 40,97
    outrosDescontos: 2596.68 + 40.97,
  });
  const linha = (grupo, rotulo) =>
    r.detalhamento[grupo].find((l) => l.rotulo === rotulo)?.valor;

  it.each([
    ["proventos", "Salário base", 9121.02],
    ["proventos", "Gratificação (GHA)", 1368.15],
    ["proventos", "GFE", 1199.18],
    ["descontos", "Auxílio-alimentação (participação)", 104.68],
    ["descontos", "Contribuição sindical", 136.82],
    ["descontos", "Imposto de Renda (IRRF)", 1911.42],
    ["descontos", "Plano odontológico (PAS)", 10.66],
    ["descontos", "Serpros - contribuição variável", 364.77],
    ["descontos", "INSS", 951.62],
    ["descontos", "Outros descontos", 2637.65],
    ["descontos", "Serpros - contribuição básica", 116.88],
  ])("%s: %s = %f", (grupo, rotulo, valor) => {
    expect(linha(grupo, rotulo)).toBe(valor);
  });

  it("plano de saúde: titular 29 + dependente 27 anos = 570,11", () => {
    // Mensalidades de 12/2024 − participação de 09/2025 (456,10)
    expect(r.deducoes.planoSaude).toBe("570,11");
  });
});

describe("contracheque de 12/2025 (101-A, período 12/2025)", () => {
  const r = calcular({
    periodo: "2025-12",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    idade: 29,
    idadesDependentesPlano: [27],
    pessoasOdontologico: 2,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
  });

  it("plano de saúde por pessoa: 442,32 + 295,34 = 737,66", () => {
    const linhas = r.detalhamento.descontos.filter((l) =>
      l.rotulo.startsWith("Plano de saúde")
    );
    expect(linhas.map((l) => l.valor)).toEqual([442.32, 295.34]);
    expect(r.deducoes.planoSaude).toBe("737,66");
  });

  it.each([
    ["irpf", "1.911,42"],
    ["inss", "951,62"],
    ["planoOdontologico", "10,66"],
    ["sindicato", "136,82"],
  ])("%s = %s", (campo, valor) => {
    expect(r.deducoes[campo]).toBe(valor);
  });
});

describe("plano de saúde por período (titular 29 anos, nível 101)", () => {
  it.each([
    ["2025-05", 797.95 - 380.08], // participação efetiva da folha (PDF: 380,07)
    ["2025-09", 797.95 - 456.1],
    ["2025-10", 797.95 - 456.1],
    ["2025-12", 1032.47 - 590.15],
    ["2026-05", 1032.47 - 590.15],
    // Estimativa: dezembro/2025 + 10,13% (tabela oficial ainda não publicada)
    ["2026-12", 1137.06 - 590.15],
  ])("%s", (periodo, esperado) => {
    const r = calcular({ periodo, nivel: 101, idade: 29 });
    const valor = r.detalhamento.descontos.find(
      (l) => l.rotulo === "Plano de saúde (PAS) - titular"
    ).valor;
    expect(valor).toBeCloseTo(esperado, 2);
  });

  it("respeita o valor mínimo da mensalidade", () => {
    // 0 a 18 anos em 12/2025: 748,65 − 590,15 = 158,50 < mínimo 168,30
    const r = calcular({ periodo: "2025-12", nivel: 101, idade: 29, idadesDependentesPlano: [5] });
    const dep = r.detalhamento.descontos.find(
      (l) => l.rotulo === "Plano de saúde (PAS) - dependente 1"
    );
    expect(dep.valor).toBe(168.3);
  });
});

describe("contracheque de 09/2025 (folha ainda com as tabelas de maio/2024)", () => {
  // Mês de férias: SALARIO 6.380,13 + SALARIO FERIAS 2.198,71 = 8.578,84
  const r = calcular({
    periodo: "2025-09",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    idade: 28,
    idadesDependentesPlano: [26],
    pessoasOdontologico: 2,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
  });
  const linha = (grupo, rotulo) =>
    r.detalhamento[grupo].find((l) => l.rotulo === rotulo)?.valor;

  it.each([
    ["proventos", "Salário base", 8578.84],
    ["proventos", "Gratificação (GHA)", 1286.83],
    ["proventos", "GFE", 1127.9],
    ["descontos", "Auxílio-alimentação (participação)", 98.46],
    ["descontos", "Contribuição sindical", 128.68],
    ["descontos", "Serpros - contribuição variável", 330.03],
    ["descontos", "Serpros - contribuição básica", 109.94],
    ["descontos", "INSS", 951.62],
  ])("%s: %s = %f", (grupo, rotulo, valor) => {
    expect(linha(grupo, rotulo)).toBe(valor);
  });

  it("plano de saúde: titular 28 + dependente 26 anos = 456,52", () => {
    // 2 × (684,36 − 456,10): confirma a mensalidade de 12/2024 (24 a 28 anos)
    // e a participação de 09/2025 já neste mês
    expect(r.deducoes.planoSaude).toBe("456,52");
  });

  it("IR: 1.127,17 (o salário de férias é tributado à parte)", () => {
    const ir = calcularIRRF(
      {
        rendimentos: 6380.13 + 1286.83 + 1127.9,
        inss: 951.62,
        previdenciaComplementar: 109.94 + 330.03,
      },
      dadosDoPeriodo("2025-09").tributos
    );
    expect(ir.valor).toBe(1127.17);
  });
});

describe("contracheque de 10/2025: retroativo de 5 meses do reajuste de 6,32%", () => {
  const parametros = {
    periodo: "2025-10",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    idade: 29,
    idadesDependentesPlano: [27],
    pessoasOdontologico: 2,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
  };
  const sem = calcular(parametros);
  const r = calcular({ ...parametros, retroativoMeses: 5 });
  const linha = (rotulo) =>
    [...r.detalhamento.proventos, ...r.detalhamento.descontos].find(
      (l) => l.rotulo === rotulo
    )?.valor;

  it.each([
    // RET.REAJUSTE/SAL 2.247,71 + RET.REAJUSTE/SAL.FE 2.198,71→463,19
    ["Retroativo - salário", 2710.9],
    ["Retroativo - gratificação (GHA)", 406.6],
    ["Retroativo - GFE", 356.4],
    ["Retroativo - Serpros básica", 34.7],
    ["Retroativo - Serpros variável", 173.7],
    ["Retroativo - sindicato", 40.7],
    ["Retroativo - tíquete 8%", 31.1],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(rotulo)).toBe(valor);
  });

  it("não há retroativo de INSS (já no teto)", () => {
    expect(linha("Retroativo - INSS")).toBeUndefined();
  });

  it("o salário do mês continua o mesmo", () => {
    expect(r.deducoes.planoSaude).toBe("570,11");
    expect(linha("Salário base")).toBe(9121.02);
    expect(r.valores.retroativo).toBe(3473.9);
    expect(r.valores.bruto).toBe(11688.35 + 3473.9);
  });

  it("IR do mês inclui o retroativo (2.682,05 sem a parte das férias)", () => {
    // No contracheque, a parte do retroativo referente às férias (463,19)
    // foi tributada à parte; o restante entrou no IR do mês.
    const ir = calcularIRRF(
      {
        rendimentos: 11688.35 + 2247.71 + 406.6 + 356.4,
        inss: 951.62,
        previdenciaComplementar: 116.88 + 364.77 + 34.7 + 173.7,
      },
      dadosDoPeriodo("2025-10").tributos
    );
    expect(ir.valor).toBe(2682.05);
    // No simulador (sem férias), todo o retroativo entra no IR do mês
    const irSimulador = Number(r.deducoes.irpf.replace(".", "").replace(",", "."));
    const irSem = Number(sem.deducoes.irpf.replace(".", "").replace(",", "."));
    expect(irSimulador - irSem).toBeCloseTo((3473.9 - 208.4) * 0.275, 1);
  });

  it("sem retroativo nos períodos que não têm reajuste atrasado", () => {
    const outro = calcular({ ...parametros, periodo: "2026-05", retroativoMeses: 5 });
    expect(outro.valores.retroativo).toBe(0);
  });
});

describe("retroativo hipotético (reajuste futuro)", () => {
  const parametros = {
    periodo: "2026-05",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
  };
  const linha = (r, rotulo) =>
    [...r.detalhamento.proventos, ...r.detalhamento.descontos].find(
      (l) => l.rotulo === rotulo
    )?.valor;

  it("diferença com e sem o reajuste, vezes os meses informados", () => {
    const r = calcular({ ...parametros, reajuste: 5, retroativoMeses: 3 });
    // 9.587,10 × 1,05 = 10.066,46 → diferença 479,36
    expect(linha(r, "Retroativo - salário")).toBe(3 * 479.36);
    expect(r.detalhamento.informacoes.find((i) => i.rotulo === "Retroativo").valor).toContain(
      "estimativa"
    );
  });

  it("os meses não têm valor padrão: sem meses, sem retroativo", () => {
    const r = calcular({ ...parametros, reajuste: 5 });
    expect(r.valores.retroativo).toBe(0);
  });

  it("sem reajuste não há retroativo hipotético", () => {
    const r = calcular({ ...parametros, retroativoMeses: 3 });
    expect(r.valores.retroativo).toBe(0);
  });

  it.each([1, 2, 7])("proporcional aos meses (%i)", (meses) => {
    const r = calcular({ ...parametros, reajuste: 5, retroativoMeses: meses });
    expect(linha(r, "Retroativo - salário")).toBeCloseTo(meses * 479.36, 2);
  });
});

describe("plano odontológico por período (50% da mensalidade por pessoa)", () => {
  it.each([
    ["2025-05", 5.04], // metade de R$ 10,09 = 5,045, para baixo
    ["2025-08", 5.33], // reajuste de 5,711%: R$ 10,66 a partir de 08/2025
    ["2026-05", 5.33],
  ])("%s: R$ %f por pessoa", (periodo, valor) => {
    expect(dadosDoPeriodo(periodo).odontologico).toBe(valor);
  });

  it("contracheque de 06/2025: titular + 1 dependente = R$ 10,08", () => {
    const r = new PGCS().calculate({
      periodo: "2025-05",
      nivel: 101,
      degrau: "A",
      classe: "Classe I",
      gfeIndex: 12,
      pessoasOdontologico: 2,
    });
    expect(r.deducoes.planoOdontologico).toBe("10,08");
  });

  it("contracheque de 08/2025 em diante: titular + 1 dependente = R$ 10,66", () => {
    const r = new PGCS().calculate({
      periodo: "2025-08",
      nivel: 101,
      degrau: "A",
      classe: "Classe I",
      gfeIndex: 12,
      pessoasOdontologico: 2,
    });
    expect(r.deducoes.planoOdontologico).toBe("10,66");
  });
});

describe("contracheque de 03/2024: odontológico de R$ 5,00", () => {
  it("metade de R$ 9,99 = 4,995 → 5,00 (empate vai para o par)", () => {
    expect(odontologicoVigente("2024-03")).toBe(5.0);
  });
});

describe("contracheques de 12/2024 e 06/2025: plano de saúde de R$ 608,56", () => {
  it("titular (28) e dependente (26) na faixa 24–28: 2 × 304,28", () => {
    const r = calcular({
      periodo: "2025-05",
      nivel: 101,
      degrau: "A",
      idade: 28,
      idadesDependentesPlano: [26],
    });
    expect(r.deducoes.planoSaude).toBe("608,56");
  });
});

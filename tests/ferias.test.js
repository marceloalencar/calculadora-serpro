import { describe, expect, it } from "vitest";
import { parametrosPadrao } from "@/data/parametros-padrao";
import { PGCS } from "@/service/pgcs";
import { calcularFerias, descontarDiasDeFerias } from "@/service/ferias";
import { arredondarFolha, valorDiario } from "@/util/arredondamento";

const pgcs = new PGCS();
const calcular = (p) => pgcs.calculate({ ...parametrosPadrao, ...p });
const linha = (r, rotulo) =>
  [...r.detalhamento.proventos, ...r.detalhamento.descontos].find(
    (l) => l.rotulo === rotulo
  )?.valor;

// 102-A, Classe I, GFE 12, Serpros 5%, plano (30 anos), odonto e sindicato:
// remuneração fixa 10.018,55 + 1.502,78 + 1.260,46 = 12.781,79
const analista102 = {
  periodo: "2026-05",
  nivel: 102,
  degrau: "A",
  classe: "Classe I",
  gfeIndex: 12,
  idade: 30,
  pessoasOdontologico: 1,
  percentualSerpros: 5,
  idadeSerpros: 27,
  checkSindicato: true,
};

describe("arredondamento da folha (empate vai para o centavo par)", () => {
  it.each([
    [9.99 / 2, 5.0], // odontológico até 07/2024 (contracheque 03/2024)
    [10.09 / 2, 5.04], // odontológico 08/2024 a 07/2025
    [10993.57 / 2, 5496.78], // 1ª parcela do 13º de 2025
    [12285.63 / 2, 6142.82], // 1ª parcela do 13º de 2026
    [4864.6 * 0.275 - 908.73, 429.04], // IR de 09/2026
    [12781.79 / 2, 6390.9], // empate exato: vai para o par
    [2130.298, 2130.3],
    [0, 0],
  ])("%f → %f", (valor, esperado) => {
    expect(arredondarFolha(valor)).toBe(esperado);
  });

  it.each([
    [12781.79, 15, 6390.89], // 426,0596 × 15 = 6.390,894 (09/2026)
    [12781.79, 5, 2130.3], // 11/2026
    [10993.57, 6, 2198.71], // 09/2025
  ])("salário de férias: diária de %f truncada em 4 casas × %i dias = %f", (r, dias, esperado) => {
    expect(arredondarFolha(valorDiario(r) * dias)).toBe(esperado);
  });
});

describe("férias: cálculo das verbas", () => {
  it("dias vendidos limitados a 10 e dias no mês a 30", () => {
    const f = calcularFerias({ remuneracao: 3000, diasNoMes: 40, diasVendidos: 15 });
    expect(f.dias).toBe(30);
    expect(f.vendidos).toBe(10);
  });

  it("o salário de férias sai primeiro do salário, depois das gratificações", () => {
    expect(
      descontarDiasDeFerias({ base: 100, gratificao: 50, gfe: 30, gfc: 0 }, 120)
    ).toEqual({ base: 0, gratificao: 30, gfe: 30, gfc: 0 });
  });
});

describe("contracheque de 08/2026: adiantamento das férias de 09/2026 (15 dias + 10 vendidos)", () => {
  const r = calcular({
    ...analista102,
    diasFeriasPeriodo: 15,
    diasFeriasVendidos: 10,
    mediaHorasExtrasFerias: 265.09,
  });
  const normal = calcular(analista102);

  it.each([
    ["1/3 de férias", 3624.13],
    ["Abono pecuniário (dias vendidos)", 4348.96],
    ["Férias - reflexo das horas extras", 220.91],
    ["Salário base", 10018.55],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("IR do mês não muda; IR à parte sobre 1/3 + reflexo é zero (redução 2026)", () => {
    expect(r.deducoes.irpf).toBe(normal.deducoes.irpf);
    expect(r.deducoes.irFerias).toBe("0,00");
    expect(linha(r, "IR sobre férias")).toBeUndefined();
  });

  it("o líquido sobe exatamente pelas verbas de férias", () => {
    expect(Math.round((r.valores.liquido - normal.valores.liquido) * 100) / 100).toBe(
      3624.13 + 4348.96 + 220.91
    );
  });
});

describe("contracheque de 10/2026: adiantamento das férias de 11/2026 (5 dias)", () => {
  const r = calcular({
    ...analista102,
    diasFeriasPeriodo: 5,
    mediaHorasExtrasFerias: 265.09,
  });

  it.each([
    ["1/3 de férias", 724.83],
    ["Férias - reflexo das horas extras", 44.18],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("IR do mês = 2.186,53, sem abono", () => {
    expect(r.deducoes.irpf).toBe("2.186,53");
    expect(linha(r, "Abono pecuniário (dias vendidos)")).toBeUndefined();
  });
});

describe("contracheque de 09/2026: 15 dias de férias (IR 301,34 + IR férias 301,33)", () => {
  const r = calcular({ ...analista102, diasFerias: 15 });

  it.each([
    ["Salário base", 3627.66],
    ["Salário de férias", 6390.89],
    ["Gratificação (GHA)", 1502.78],
    ["GFE", 1260.46],
    ["IR sobre férias", 301.33],
    ["Imposto de Renda (IRRF)", 301.34],
    ["INSS", 988.07],
    ["Contribuição sindical", 150.28],
    ["Serpros - contribuição variável", 410.41],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("o bruto do mês não muda", () => {
    expect(r.valores.bruto).toBe(12781.79);
  });
});

describe("contracheque de 11/2026: 5 dias de férias e Serpros variável de 10% (IR 1.487,83)", () => {
  const r = calcular({ ...analista102, diasFerias: 5, percentualSerpros: 10 });

  it.each([
    ["Salário base", 7888.25],
    ["Salário de férias", 2130.3],
    ["Serpros - contribuição variável", 820.82],
    ["Imposto de Renda (IRRF)", 1487.83],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("IR sobre 2.130,30 de férias é zero", () => {
    expect(r.deducoes.irFerias).toBe("0,00");
  });
});

describe("contracheque de 09/2025: 6 dias de férias (tabelas de maio/2024)", () => {
  const r = calcular({
    periodo: "2025-09",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
    diasFerias: 6,
  });

  it.each([
    ["Salário base", 6380.13],
    ["Salário de férias", 2198.71],
    ["Imposto de Renda (IRRF)", 1127.17],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });
});

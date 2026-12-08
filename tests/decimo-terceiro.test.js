import { describe, expect, it } from "vitest";
import { parametrosPadrao } from "@/data/parametros-padrao";
import { PGCS } from "@/service/pgcs";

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

describe("contracheque de 06/2025: 1ª parcela do 13º", () => {
  const r = calcular({
    periodo: "2025-05",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
    primeiraParcela13: true,
  });

  it("1ª parcela = metade da remuneração (5.496,78), sem descontos", () => {
    expect(linha(r, "13º salário - 1ª parcela")).toBe(5496.78);
  });

  it("IR do mês não inclui a 1ª parcela (1.731,81)", () => {
    expect(r.deducoes.irpf).toBe("1.731,81");
    expect(r.deducoes.inss).toBe("951,62");
  });
});

describe("contracheque 13/2025: 2ª parcela do 13º", () => {
  const parametros = {
    folha: "decimoTerceiro",
    periodo: "2025-12",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    percentualSerpros: 5,
    idadeSerpros: 27,
    mediaVariaveis13: 58.44,
    adiantamento13: 5496.78,
  };
  const r = calcular(parametros);

  it.each([
    ["13º salário", 11688.35],
    ["13º - média de variáveis", 58.44],
    ["IR sobre o 13º", 1926.52],
    ["INSS sobre o 13º", 951.62],
    ["Serpros - contribuição básica (13º)", 117.47],
    ["Serpros - contribuição variável (13º)", 367.69],
    ["Desconto do adiantamento (1ª parcela)", 5496.78],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("líquido da 2ª parcela", () => {
    expect(r.valores.liquido).toBe(2886.71);
    expect(r.folha).toBe("decimoTerceiro");
  });

  it("sem adiantamento informado, desconta metade da remuneração", () => {
    const s = calcular({ ...parametros, adiantamento13: "" });
    // 11.688,35 ÷ 2 = 5.844,175 → 5.844,18 (empate vai para o par)
    expect(linha(s, "Desconto do adiantamento (1ª parcela)")).toBe(5844.18);
  });

  it("ignora plano, sindicato e alimentação", () => {
    const s = calcular({ ...parametros, idade: 30, checkSindicato: true, outrosDescontos: 100 });
    expect(s.valores.descontos).toBe(r.valores.descontos);
    expect(s.valores.alimentacao).toBe(0);
  });

  it("descontos do detalhamento somam o total", () => {
    const soma = r.detalhamento.descontos.reduce((t, l) => t + l.valor, 0);
    expect(Math.round(soma * 100) / 100).toBe(r.valores.descontos);
  });
});

describe("13º a partir de 2026", () => {
  it("IR do 13º sem desconto simplificado e com as tabelas do período", () => {
    const r = calcular({ ...analista102, folha: "decimoTerceiro" });
    expect(r.detalhamento.informacoes.find((i) => i.rotulo === "Tabelas de INSS e IR").valor).toContain(
      "2026"
    );
    expect(linha(r, "INSS sobre o 13º")).toBe(988.07);
  });
});

describe("prévia 13/2026: 2ª parcela (102-A, GFE 12, Serpros 10%)", () => {
  const r = calcular({
    ...analista102,
    folha: "decimoTerceiro",
    periodo: "2026-12",
    percentualSerpros: 10,
    mediaVariaveis13: 457.22,
    // 1ª parcela paga com o nível 101-A: 12.285,63 ÷ 2
    adiantamento13: 6142.82,
  });

  it.each([
    ["13º salário", 12781.79],
    ["13º - média de variáveis", 457.22],
    ["IR sobre o 13º", 2185.57],
    ["INSS sobre o 13º", 988.07],
    ["Serpros - contribuição básica (13º)", 132.39],
    ["Serpros - contribuição variável (13º)", 866.54],
    ["Desconto do adiantamento (1ª parcela)", 6142.82],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("bruto 13.239,01, descontos 10.315,39, líquido 2.923,62", () => {
    expect(r.valores.bruto).toBe(13239.01);
    expect(r.valores.descontos).toBe(10315.39);
    expect(r.valores.liquido).toBe(2923.62);
  });

  it("FGTS de 567,69 sobre a 2ª parcela (truncado)", () => {
    expect(r.valores.fgts).toBe(567.69);
  });
});

describe("contracheque de 06/2026: 1ª parcela do 13º (101-A, GFE 12)", () => {
  const r = calcular({
    periodo: "2026-05",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    idade: 29,
    pessoasOdontologico: 2,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
    // Consignado
    outrosDescontos: 2596.68,
    primeiraParcela13: true,
  });

  it.each([
    ["Salário base", 9587.1],
    ["Gratificação (GHA)", 1438.07],
    ["GFE", 1260.46],
    ["Auxílio-alimentação (participação)", 110.04],
    ["Contribuição sindical", 143.81],
    ["Imposto de Renda (IRRF)", 2058.27],
    ["Plano odontológico (PAS)", 10.66],
    ["Plano de saúde (PAS) - titular", 442.32],
    ["Serpros - contribuição variável", 385.6],
    ["INSS", 988.07],
    ["Outros descontos", 2596.68],
    ["Serpros - contribuição básica", 122.86],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("1ª parcela: 6.142,82 no contracheque (12.285,63 ÷ 2 = 6.142,815 → par)", () => {
    expect(linha(r, "13º salário - 1ª parcela")).toBe(6142.82);
  });
});

describe("contracheque 13/2024: 13º proporcional e contribuição de risco", () => {
  // 101-A, GFE 12, Serpros 15% (adesão aos 27 anos). Remuneração de
  // 8.578,84 + 1.286,83 + 1.127,90 = 10.993,57. O contracheque paga 11/12
  // (10.077,44) e desconta 1/12 (916,13): a base é 10/12 = 9.161,31.
  // A 1ª parcela foi paga com as tabelas de maio/2023: 10.547,41 ÷ 2.
  const r = calcular({
    folha: "decimoTerceiro",
    periodo: "2024-12",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    percentualSerpros: 15,
    idadeSerpros: 27,
    avos13: 10,
    adiantamento13: 5273.71,
  });

  it.each([
    ["13º salário", 9161.31],
    ["INSS sobre o 13º", 908.85],
    ["IR sobre o 13º", 1138.03],
    ["Serpros - contribuição básica (13º)", 91.61],
    ["Serpros - contribuição variável (13º)", 748.53],
    ["Serpros - contribuição de risco (13º)", 15.86],
    ["Desconto do adiantamento (1ª parcela)", 5273.71],
  ])("%s: R$ %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("líquido: 10.077,44 − 9.092,72 = R$ 984,72", () => {
    expect(r.remuneracao.liquido).toBe("984,72");
  });

  it("sem risco no 13º depois da suspensão (04/2025)", () => {
    const s = calcular({
      folha: "decimoTerceiro",
      periodo: "2025-12",
      nivel: 101,
      degrau: "A",
      classe: "Classe I",
      percentualSerpros: 15,
      idadeSerpros: 27,
    });
    expect(linha(s, "Serpros - contribuição de risco (13º)")).toBeUndefined();
  });
});

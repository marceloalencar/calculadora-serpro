import { describe, expect, it } from "vitest";
import { parametrosPadrao } from "@/data/parametros-padrao";
import { buscarProgramaPPLR } from "@/data/pplr";
import { PGCS } from "@/service/pgcs";
import {
  calcularPPLR,
  empregadosEquivalentes,
  estimarAnalista,
  estimarValorTotal,
} from "@/service/pplr";
import { calcularIRPLR } from "@/service/tributos";

const pgcs = new PGCS();
const calcular = (p) => pgcs.calculate({ ...parametrosPadrao, ...p });
const linha = (r, rotulo) =>
  [...r.detalhamento.proventos, ...r.detalhamento.descontos].find(
    (l) => l.rotulo === rotulo
  )?.valor;

describe("valor total do programa (25% do dividendo mínimo)", () => {
  it("PPLR 2025: lucro 755.068.419,28 → valor previsto 44.904.678,11", () => {
    // Destinação do resultado de 2025: reserva legal 37.753.420,96 e
    // realização da reserva de reavaliação 1.159.852 (R$ 1.160 mil no quadro)
    const t = estimarValorTotal({
      lucroLiquido: 755068419.28,
      ajustesDividendo: 1159852,
      escala: 0.99,
    });
    expect(t.dividendoMinimo).toBeCloseTo(179618712.52, -1);
    expect(t.valorPrevisto).toBeCloseTo(44904678.11, -1);
    expect(t.valorTotal).toBeCloseTo(44455631.34, -1);
  });

  it("dividendo mínimo publicado × 25% = valor previsto do relatório", () => {
    for (const ano of [2024, 2025]) {
      const p = buscarProgramaPPLR(ano);
      expect(p.dividendoMinimo * 0.25).toBeCloseTo(p.valorPrevisto, -2);
      expect(p.valorPrevisto * p.escala).toBeCloseTo(p.valorDistribuido, 1);
    }
  });

  it("valor integral do Analista = valor médio integral do relatório", () => {
    for (const ano of [2024, 2025]) {
      const p = buscarProgramaPPLR(ano);
      const total = p.analista.linear + p.analista.variavel;
      expect(Math.abs(total - p.valorMedioIntegral)).toBeLessThan(1);
    }
  });

  it("empregados equivalentes ficam perto do painel de dezembro", () => {
    expect(empregadosEquivalentes(buscarProgramaPPLR(2025))).toBeCloseTo(6012.2, 1);
    expect(empregadosEquivalentes(buscarProgramaPPLR(2024))).toBeCloseTo(5906.4, 1);
  });
});

describe("PPLR do Analista sem GFC", () => {
  it("2025, ano inteiro: 4.880,21 + 1.991,10 = 6.871,31 (contracheque 06/2026)", () => {
    const p = calcularPPLR({ ano: 2025 });
    expect([p.linear, p.variavel, p.total]).toEqual([4880.21, 1991.1, 6871.31]);
  });

  it("2024, 317 de 366 dias: 3.949,67 + 1.630,41 = 5.580,08 (contracheque 06/2025)", () => {
    const p = calcularPPLR({ ano: 2024, diasTrabalhados: 317 });
    expect([p.linear, p.variavel, p.total]).toEqual([3949.67, 1630.41, 5580.08]);
  });

  it("cada falta injustificada reduz 10%, até 10 faltas", () => {
    expect(calcularPPLR({ ano: 2025, faltas: 2 }).linear).toBe(3904.17);
    expect(calcularPPLR({ ano: 2025, faltas: 15 }).total).toBe(0);
  });

  it("ano sem programa: nada", () => {
    expect(calcularPPLR({ ano: 2019 })).toBeNull();
  });
});

describe("estimativa para ano sem relatório", () => {
  it("aplicada aos dados de 2025, reproduz o valor pago", () => {
    const p2025 = buscarProgramaPPLR(2025);
    const e = estimarAnalista(
      { ...p2025, ajustesDividendo: 1159852, estimativa: true },
      p2025.lucroLiquido
    );
    expect(Math.abs(e.linear - 4880.21)).toBeLessThan(0.05);
    expect(Math.abs(e.variavel - 1991.1)).toBeLessThan(0.05);
  });

  it("2026 com lucro de R$ 1,65 bi: cerca de R$ 14.700", () => {
    const p = calcularPPLR({ ano: 2026, lucroLiquido: 1.65e9 });
    expect(p.estimativa).not.toBeNull();
    expect(p.total).toBeGreaterThan(14000);
    expect(p.total).toBeLessThan(15500);
  });

  it("2026 com o padrão (lucro do 3º trimestre anualizado): R$ 15.205,95", () => {
    const p = calcularPPLR({ ano: 2026 });
    expect(p.estimativa.lucroLiquido).toBe(1706572000);
    expect(p.integral).toEqual({ linear: 10799.72, variavel: 4406.23 });
    expect(p.total).toBe(15205.95);
  });

  it("o lucro informado muda a estimativa na proporção", () => {
    const a = calcularPPLR({ ano: 2026, lucroLiquido: 1e9 }).total;
    const b = calcularPPLR({ ano: 2026, lucroLiquido: 2e9 }).total;
    expect(b / a).toBeCloseTo(2, 2);
  });
});

describe("IR sobre a PLR (tabela anual desde 05/2025)", () => {
  it.each([
    [6871.31, 0],
    [8214.4, 0],
    [9000, 58.92], // 7,5% − 616,08
    [10000, 139.75], // 15% − 1.360,25
    [15000, 1027.22], // 22,5% − 2.347,78
    [20000, 2333.2], // 27,5% − 3.166,80
  ])("PLR de R$ %f → IR %f", (valor, ir) => {
    expect(calcularIRPLR(valor).valor).toBe(ir);
  });
});

describe("contracheque de 06/2026 com a PPLR 2025 (101-A, GFE 12)", () => {
  const parametros = {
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
    outrosDescontos: 2596.68,
    primeiraParcela13: true,
  };
  const sem = calcular(parametros);
  const r = calcular({ ...parametros, pplrAno: 2025 });

  it("parcelas da PPLR", () => {
    expect(linha(r, "PPLR 2025 - parcela linear")).toBe(4880.21);
    expect(linha(r, "PPLR 2025 - parcela variável")).toBe(1991.1);
  });

  it("não altera INSS, IR do mês, Serpros e FGTS; IR da PPLR é zero", () => {
    expect(r.deducoes.irpf).toBe("2.058,27");
    expect(r.deducoes.inss).toBe(sem.deducoes.inss);
    expect(r.deducoes.serpros).toBe(sem.deducoes.serpros);
    expect(r.valores.fgts).toBe(sem.valores.fgts);
    expect(linha(r, "IR sobre a PPLR")).toBeUndefined();
  });

  it("bruto 25.299,76 e líquido 18.441,45, como no contracheque", () => {
    expect(r.valores.bruto).toBe(25299.76);
    expect(r.valores.liquido).toBe(18441.45);
    expect(r.valores.liquido - sem.valores.liquido).toBeCloseTo(6871.31, 2);
  });
});

describe("contracheque de 06/2025: PPLR 2024 adiantada por fora da folha", () => {
  const parametros = {
    periodo: "2025-05",
    nivel: 101,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
    primeiraParcela13: true,
  };
  const sem = calcular(parametros);
  const r = calcular({
    ...parametros,
    pplrAno: 2024,
    pplrDias: 317,
    pplrForaDaFolha: true,
  });

  it.each([
    ["PPLR 2024 - parcela variável", 1630.41],
    ["PPLR 2024 - parcela linear", 3949.67],
    ["PLR - adiantamento", 5580.08],
  ])("%s = %f", (rotulo, valor) => {
    expect(linha(r, rotulo)).toBe(valor);
  });

  it("o líquido da folha não muda e o IR do mês continua 1.731,81", () => {
    expect(r.valores.liquido).toBe(sem.valores.liquido);
    expect(r.deducoes.irpf).toBe("1.731,81");
  });
});

import { describe, expect, it } from "vitest";
import { parametrosPadrao } from "@/data/parametros-padrao";
import { calcularHoraExtra, formatarMinutos } from "@/service/hora-extra";
import { calcularIRRF } from "@/service/tributos";
import { PGCS } from "@/service/pgcs";

describe("hora extra", () => {
  // Contracheque 04/2026, 101-A, Classe I, GFE 12 (tabela anterior a 05/2026):
  // salário 9.121,02 + GHA 1.368,15 + GFE 1.199,18 = 11.688,35
  // HORA EXTRA 50% = 705,68 (483 minutos = 8h03)
  it("confere com o contracheque de 04/2026 (50%)", () => {
    const he = calcularHoraExtra({
      remuneracao: 9121.02 + 1368.15 + 1199.18,
      minutos: 483,
      percentual: 50,
    });
    expect(he.valor).toBe(705.68);
  });

  it("não arredonda o valor da hora antes de multiplicar", () => {
    // Arredondando a hora (87,66) o resultado seria 705,66
    const he = calcularHoraExtra({ remuneracao: 11688.35, minutos: 483, percentual: 50 });
    expect(he.valorHoraExtra).toBeCloseTo(87.662625, 6);
    expect(he.valor).not.toBe(705.66);
  });

  it("100% dobra o valor da hora", () => {
    const he = calcularHoraExtra({ remuneracao: 12000, minutos: 60, percentual: 100 });
    expect(he.valor).toBe(120);
  });

  it("minutos vazios ou negativos não geram valor", () => {
    expect(calcularHoraExtra({ remuneracao: 12000, minutos: "", percentual: 50 }).valor).toBe(0);
    expect(calcularHoraExtra({ remuneracao: 12000, minutos: -10, percentual: 50 }).valor).toBe(0);
  });

  it("IR do contracheque de 04/2026 inclui a hora extra", () => {
    const ir = calcularIRRF({
      rendimentos: 9121.02 + 1368.15 + 1199.18 + 705.68,
      inss: 988.07,
      previdenciaComplementar: 116.88 + 364.77,
    });
    expect(ir.valor).toBe(2095.46);
  });

  it.each([
    [483, "8h03"],
    [60, "1h00"],
    [5, "0h05"],
    ["", "0h00"],
  ])("formata %s minutos como %s", (minutos, texto) => {
    expect(formatarMinutos(minutos)).toBe(texto);
  });
});

describe("hora extra na simulação", () => {
  const pgcs = new PGCS();
  const base = {
    ...parametrosPadrao,
    nivel: 102,
    gfeIndex: 12,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkSindicato: true,
  };
  const sem = pgcs.calculate(base);
  const com = pgcs.calculate({ ...base, minutosHoraExtra50: 483, minutosHoraExtra100: 60 });

  it("soma as horas extras ao bruto", () => {
    // hora = 12.781,79 / 200 = 63,90895
    // 50%: 63,90895 × 1,5 × 8,05 = 771,70 | 100%: 63,90895 × 2 = 127,82
    expect(com.valores.horasExtras).toBe(899.52);
    expect(com.valores.bruto).toBe(13681.31);
  });

  it("não altera Serpros nem sindicato", () => {
    expect(com.deducoes.serpros).toBe(sem.deducoes.serpros);
    expect(com.deducoes.sindicato).toBe(sem.deducoes.sindicato);
  });

  it("aumenta o IR (27,5% sobre as horas extras)", () => {
    const irSem = Number(sem.deducoes.irpf.replace(".", "").replace(",", "."));
    const irCom = Number(com.deducoes.irpf.replace(".", "").replace(",", "."));
    expect(irCom - irSem).toBeCloseTo(899.52 * 0.275, 1);
  });

  it("aparece no detalhamento com a conta", () => {
    const linha = com.detalhamento.proventos.find((p) => p.rotulo === "Hora extra 50%");
    expect(linha.valor).toBe(771.7);
    expect(linha.regra).toContain("8h03");
  });
});

describe("hora extra paga no mês seguinte", () => {
  // Contracheque de 08/2026 (já no nível 102-A): HORA EXTRA 100% = 497,57.
  // A hora extra foi feita em 07/2026, ainda no nível 101-A, e é calculada
  // com a remuneração daquele mês: 9.587,10 + GHA 1.438,07 + GFE 1.260,46.
  it("243 minutos a 100% com a remuneração do 101-A = 497,57", () => {
    const he = calcularHoraExtra({
      remuneracao: 9587.1 + 1438.07 + 1260.46,
      minutos: 243,
      percentual: 100,
    });
    expect(he.valor).toBe(497.57);
  });
});

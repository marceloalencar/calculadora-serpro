import { describe, expect, it } from "vitest";
import { calcularFGTS, calcularINSS, calcularIRRF } from "@/service/tributos";

describe("INSS 2026", () => {
  it("aplica 7,5% até o salário mínimo", () => {
    expect(calcularINSS(1621).valor).toBe(121.57);
  });

  it("soma as faixas progressivas", () => {
    // 121,57 + 115,36 + 11,65 (12% sobre 97,16)
    expect(calcularINSS(3000).valor).toBe(248.58);
  });

  it("limita ao teto, truncando cada faixa como a folha do Serpro", () => {
    expect(calcularINSS(8475.55).valor).toBe(988.07);
    expect(calcularINSS(12781.79).valor).toBe(988.07);
    expect(calcularINSS(12781.79).base).toBe(8475.55);
  });

  it("retorna zero para salário zero", () => {
    expect(calcularINSS(0).valor).toBe(0);
  });
});

describe("IRRF 2026", () => {
  it("zera o imposto para rendimentos até R$ 5.000 (Lei 15.270/2025)", () => {
    const inss = calcularINSS(5000).valor;
    const ir = calcularIRRF({ rendimentos: 5000, inss });
    expect(ir.impostoTabela).toBeGreaterThan(0);
    expect(ir.valor).toBe(0);
  });

  it("aplica a redução parcial entre R$ 5.000 e R$ 7.350 (exemplo da Receita)", () => {
    // Redução = 978,62 - 0,133145 x 5.900 = 193,06
    const ir = calcularIRRF({ rendimentos: 5900, inss: 627.51 });
    expect(ir.reducao).toBe(193.06);
    expect(ir.valor).toBe(348.14);
  });

  it("não aplica redução acima de R$ 7.350", () => {
    const ir = calcularIRRF({ rendimentos: 7350.01, inss: 900 });
    expect(ir.reducao).toBe(0);
  });

  it("usa o desconto simplificado quando é mais vantajoso", () => {
    const ir = calcularIRRF({ rendimentos: 3000, inss: 0 });
    expect(ir.usouSimplificado).toBe(true);
    expect(ir.deducoes).toBe(607.2);
  });

  it("usa as deduções legais quando são maiores que o simplificado", () => {
    const ir = calcularIRRF({ rendimentos: 12781.79, inss: 988.07 });
    expect(ir.usouSimplificado).toBe(false);
  });

  describe("dependentes (R$ 189,59 cada)", () => {
    const base = {
      rendimentos: 12781.79,
      inss: 988.07,
      previdenciaComplementar: 538.23,
    };

    it.each([
      [0, 11255.49, 2186.53],
      [1, 11065.9, 2134.39],
      [2, 10876.31, 2082.26],
      [3, 10686.72, 2030.12],
    ])("%i dependente(s): base %f, IR %f", (dependentes, baseIr, valor) => {
      const ir = calcularIRRF({ ...base, dependentes });
      expect(ir.deducaoDependentes).toBeCloseTo(dependentes * 189.59, 2);
      expect(ir.base).toBe(baseIr);
      expect(ir.valor).toBe(valor);
    });
  });
});

describe("FGTS", () => {
  it("calcula 8% da remuneração", () => {
    expect(calcularFGTS(12781.79)).toBe(1022.54);
  });

  it("trunca nos centavos, como no contracheque (8% de 7.096,19 = 567,6952)", () => {
    expect(calcularFGTS(7096.19)).toBe(567.69);
  });
});

describe("arredondamento do IR em empates", () => {
  it("1.337,765 vira 1.337,77, apesar do ponto flutuante (IR 301,34)", () => {
    const ir = calcularIRRF({
      rendimentos: 6390.9,
      inss: 988.07,
      previdenciaComplementar: 538.23,
    });
    expect(ir.valor).toBe(301.34);
  });
});

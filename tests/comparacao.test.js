import { describe, expect, it } from "vitest";
import { parametrosPadrao } from "@/data/parametros-padrao";
import { PGCS } from "@/service/pgcs";
import { compararSimulacoes } from "@/service/comparacao";

const pgcs = new PGCS();
const calcular = (p) => pgcs.calculate({ ...parametrosPadrao, ...p });

describe("comparação de simulações", () => {
  it("simulações iguais não têm diferença", () => {
    const r = calcular({});
    const c = compararSimulacoes(r, r);
    for (const l of [...c.proventos, ...c.descontos, ...c.totais]) {
      expect(l.diferenca).toBe(0);
    }
  });

  it("calcula a diferença do líquido em R$ e em %", () => {
    const r1 = calcular({ nivel: 101 });
    const r2 = calcular({ nivel: 102 });
    const c = compararSimulacoes(r1, r2);
    const esperado =
      Math.round((r2.valores.liquido - r1.valores.liquido) * 100) / 100;
    expect(c.liquido.diferenca).toBe(esperado);
    expect(c.liquido.diferenca).toBeGreaterThan(0);
    expect(c.liquido.percentual).toBeCloseTo(esperado / r1.valores.liquido, 10);
  });

  it("inclui verbas que existem em só uma das simulações", () => {
    const r1 = calcular({});
    const r2 = calcular({ gfeIndex: 12, checkSindicato: true });
    const c = compararSimulacoes(r1, r2);

    const gfe = c.proventos.find((l) => l.rotulo === "GFE");
    expect(gfe.valor1).toBe(0);
    expect(gfe.valor2).toBe(1260.46);
    expect(gfe.percentual).toBeNull();

    expect(c.descontos.map((l) => l.rotulo)).toContain("Contribuição sindical");
  });

  it("as diferenças das verbas somam a diferença dos totais", () => {
    const r1 = calcular({ idade: 30, percentualSerpros: 5, idadeSerpros: 27 });
    const r2 = calcular({ nivel: 110, classe: "Classe II", gfcIndex: 3 });
    const c = compararSimulacoes(r1, r2);
    const soma = (ls) =>
      Math.round(ls.reduce((t, l) => t + l.diferenca, 0) * 100) / 100;
    expect(soma(c.proventos)).toBe(c.totais[0].diferenca);
    expect(soma(c.descontos)).toBe(c.totais[1].diferenca);
  });
});

import { describe, expect, it } from "vitest";
import { PGCS } from "@/service/pgcs";

const pgcs = new PGCS();
const soma = (itens) =>
  Math.round(itens.reduce((t, i) => t + i.valor, 0) * 100) / 100;
const centavos = (v) => Math.round(v * 100) / 100;

const contracheque = {
  nivel: 102,
  degrau: "A",
  classe: "Classe I",
  gfeIndex: 12,
  idade: 30,
  percentualSerpros: 5,
  idadeSerpros: 27,
  checkAlimentacao: true,
  checkOdontologico: true,
};

describe("arredondamento", () => {
  it("cada verba é arredondada nos centavos antes da soma, como na folha", () => {
    // Contracheque sem sindicato e consignado: 110,04 + 2.186,53 + 410,41
    // + 988,07 + 5,33 + 442,32 + 127,82 = 4.270,52
    const r = pgcs.calculate(contracheque);
    expect(r.deducoes.resumo).toBe("4.270,52");
  });
});

describe("reajuste", () => {
  it("o desconto de 8% da alimentação acompanha o valor reajustado", () => {
    const r = pgcs.calculate({ ...contracheque, reajuste: 10 });
    expect(r.outros.alimentacao).toBe("1.512,98");
    expect(r.deducoes.deducaoAlimentacao).toBe("121,04");
  });
});

describe("detalhamento", () => {
  const r = pgcs.calculate({
    ...contracheque,
    gfcIndex: 3,
    dependentes: 2,
  });

  it("proventos somam o bruto", () => {
    expect(soma(r.detalhamento.proventos)).toBe(centavos(r.valores.bruto));
  });

  it("descontos somam o total de descontos", () => {
    expect(soma(r.detalhamento.descontos)).toBe(centavos(r.valores.descontos));
  });

  it("separa as contribuições básica e variável do Serpros", () => {
    const rotulos = r.detalhamento.descontos.map((d) => d.rotulo);
    expect(rotulos).toContain("Serpros - contribuição básica");
    expect(rotulos).toContain("Serpros - contribuição variável");
  });

  it("omite verbas que não se aplicam", () => {
    const simples = pgcs.calculate({ nivel: 101, degrau: "A", classe: "Classe I" });
    const rotulos = [
      ...simples.detalhamento.proventos,
      ...simples.detalhamento.descontos,
    ].map((d) => d.rotulo);
    expect(rotulos).toEqual([
      "Salário base",
      "Gratificação (GHA)",
      "INSS",
      "Imposto de Renda (IRRF)",
    ]);
  });
});

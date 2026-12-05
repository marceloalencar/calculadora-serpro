import { describe, expect, it } from "vitest";
import { PGCS } from "@/service/pgcs";

const pgcs = new PGCS();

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

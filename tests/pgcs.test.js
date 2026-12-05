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
  pessoasOdontologico: 1,
  periodo: "2026-05",
};

describe("arredondamento", () => {
  it("cada verba é arredondada nos centavos antes da soma, como na folha", () => {
    // Contracheque sem sindicato e consignado: 110,04 + 2.186,53 + 410,41
    // + 988,07 + 5,33 + 442,32 + 127,82 = 4.270,52
    const r = pgcs.calculate(contracheque);
    expect(r.deducoes.resumo).toBe("4.270,52");
  });
});

describe("sindicato e outros descontos", () => {
  it("sindicato: 1,5% do salário base (confere com contracheque: 150,28)", () => {
    const r = pgcs.calculate({ ...contracheque, checkSindicato: true });
    expect(r.deducoes.sindicato).toBe("150,28");
  });

  it("sindicato aceita outro percentual", () => {
    const r = pgcs.calculate({
      ...contracheque,
      checkSindicato: true,
      percentualSindicato: 1,
    });
    expect(r.deducoes.sindicato).toBe("100,19");
  });

  it("sem marcar sindicato não há desconto", () => {
    const r = pgcs.calculate({ ...contracheque, percentualSindicato: 1.5 });
    expect(r.deducoes.sindicato).toBe("0,00");
  });

  it("outros descontos reduzem só o líquido, sem alterar IR e INSS", () => {
    const sem = pgcs.calculate(contracheque);
    const com = pgcs.calculate({ ...contracheque, outrosDescontos: "2596.68" });
    expect(com.deducoes.irpf).toBe(sem.deducoes.irpf);
    expect(com.deducoes.inss).toBe(sem.deducoes.inss);
    expect(centavos(sem.valores.liquido - com.valores.liquido)).toBe(2596.68);
  });

  it("contracheque completo: total de descontos confere", () => {
    // Soma dos descontos do contracheque de mês sem férias:
    // 110,04 + 150,28 + 2.186,53 + 410,41 + 988,07 + 5,33 + 442,32
    // + 2.596,68 + 127,82 = 7.017,48
    const r = pgcs.calculate({
      ...contracheque,
      checkSindicato: true,
      outrosDescontos: 2596.68,
    });
    expect(centavos(r.valores.descontos)).toBe(7017.48);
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
    checkSindicato: true,
    outrosDescontos: 100,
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

describe("plano odontológico", () => {
  it.each([
    [0, "0,00"],
    [1, "5,33"],
    [2, "10,66"], // titular + 1 dependente (confere com contracheque)
    [3, "15,99"],
  ])("%i pessoa(s): R$ %s", (pessoas, valor) => {
    const r = pgcs.calculate({ ...contracheque, pessoasOdontologico: pessoas });
    expect(r.deducoes.planoOdontologico).toBe(valor);
  });
});

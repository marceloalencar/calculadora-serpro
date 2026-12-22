import { describe, expect, it } from "vitest";
import { PGCS } from "@/service/pgcs";
import { calcularIRRF } from "@/service/tributos";

// Contracheques reais (valores anonimizados) de Analista 102-A, Classe I,
// GFE 12, Serpros PS-II com 5% de contribuição variável, plano de saúde na
// faixa de 29 a 33 anos, odontológico e sem dependentes no IR (08/2026).
const pgcs = new PGCS();

const mesNormal = () =>
  pgcs.calculate({
    nivel: 102,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    gfcIndex: 0,
    idade: 30,
    percentualSerpros: 5,
    idadeSerpros: 27,
    checkAlimentacao: true,
    pessoasOdontologico: 1,
    dependentes: 0,
    periodo: "2026-05",
  });

describe("contracheque de mês sem férias", () => {
  const r = mesNormal();

  it.each([
    ["salário", r.remuneracao.base, "10.018,55"],
    ["gratificação (GHA 15%)", r.remuneracao.gratificao, "1.502,78"],
    ["GFE", r.remuneracao.gfe, "1.260,46"],
    ["INSS", r.deducoes.inss, "988,07"],
    ["IRRF", r.deducoes.irpf, "2.186,53"],
    ["Serpros (básica 127,82 + variável 410,41)", r.deducoes.serpros, "538,23"],
    ["plano de saúde", r.deducoes.planoSaude, "442,32"],
    ["plano odontológico", r.deducoes.planoOdontologico, "5,33"],
    ["tíquete alimentação 8%", r.deducoes.deducaoAlimentacao, "110,04"],
  ])("%s", (_, calculado, contracheque) => {
    expect(calculado).toBe(contracheque);
  });
});

describe("contracheque de 11/2026: contribuição variável do Serpros de 10%", () => {
  it("IRRF sobre salário, GHA e GFE, descontando INSS e Serpros", () => {
    // Salário 7.888,25 + GHA 1.502,78 + GFE 1.260,46 (salário de férias
    // tributado à parte); Serpros 127,82 + 820,82.
    const ir = calcularIRRF({
      rendimentos: 7888.25 + 1502.78 + 1260.46,
      inss: 988.07,
      previdenciaComplementar: 127.82 + 820.82,
    });
    expect(ir.valor).toBe(1487.83);
  });
});

describe("prévia do contracheque de 12/2026: sobreaviso, hora extra e tíquetes extras", () => {
  const r = pgcs.calculate({
    nivel: 102,
    degrau: "A",
    classe: "Classe I",
    gfeIndex: 12,
    idade: 30,
    percentualSerpros: 10,
    idadeSerpros: 27,
    checkAlimentacao: true,
    tiquetesDezembro: true,
    pessoasOdontologico: 1,
    checkSindicato: true,
    minutosHoraExtra50: 240,
    minutosSobreaviso: 360,
    periodo: "2026-12",
  });

  it.each([
    ["hora extra 50% (4h)", r.remuneracao.horasExtras, "383,45"],
    ["sobreaviso 33% (6h)", r.remuneracao.sobreaviso, "126,54"],
    ["INSS", r.deducoes.inss, "988,07"],
    ["IRRF", r.deducoes.irpf, "2.213,91"],
    ["Serpros (127,82 + 820,82)", r.deducoes.serpros, "948,64"],
    ["sindicato", r.deducoes.sindicato, "150,28"],
    ["plano de saúde", r.deducoes.planoSaude, "487,13"],
    ["plano odontológico", r.deducoes.planoOdontologico, "5,33"],
    ["tíquete alimentação 8% (48 tíquetes)", r.deducoes.deducaoAlimentacao, "220,07"],
  ])("%s", (_, calculado, contracheque) => {
    expect(calculado).toBe(contracheque);
  });

  it("bruto e líquido, sem os consignados e o recálculo do 13º", () => {
    expect(r.valores.bruto).toBe(13291.78);
    expect(r.valores.liquido).toBe(8278.35);
  });

  it("sobreaviso aparece no detalhamento; vazio ou negativo não gera linha", () => {
    const linha = (x) => x.detalhamento.proventos.find((p) => p.rotulo === "Sobreaviso 33%");
    expect(linha(r).regra).toContain("6h00");
    expect(linha(pgcs.calculate({ nivel: 102, degrau: "A", classe: "Classe I", minutosSobreaviso: -10 }))).toBeUndefined();
  });
});

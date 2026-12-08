import { describe, expect, it } from "vitest";
import { PGCS } from "@/service/pgcs";

// Quinquênio do PGCS (GTS): 5% do salário nominal a cada 5 anos, até 35%,
// para admitidos de 09/09/2022 a 16/10/2024 (ACT 2025/2027, cláusula 58ª).
const pgcs = new PGCS();
const parametros = {
  nivel: 101,
  degrau: "A",
  classe: "Classe I",
  gfeIndex: 12,
  checkAlimentacao: true,
  periodo: "2026-12",
};
const gts = (r) => r.detalhamento.proventos.find((p) => p.rotulo.includes("GTS"));

describe("GTS (quinquênios)", () => {
  it("oferece de 0% a 35%, de 5 em 5", () => {
    expect(pgcs.percentuaisGts).toEqual([0, 5, 10, 15, 20, 25, 30, 35]);
  });

  it("0% não muda nada", () => {
    const r = pgcs.calculate({ ...parametros, percentualGts: 0 });
    expect(gts(r)).toBeUndefined();
    expect(r.valores.bruto).toBe(pgcs.calculate(parametros).valores.bruto);
  });

  it("soma o percentual do salário à remuneração e à base da hora extra", () => {
    // 101-A de 05/2026: 9.587,10 × 5% = 479,355 → 479,36
    const sem = pgcs.calculate({ ...parametros, minutosHoraExtra50: 60 });
    const r = pgcs.calculate({ ...parametros, percentualGts: 5, minutosHoraExtra50: 60 });
    expect(gts(r)).toMatchObject({ valor: 479.36, regra: "1 quinquênio (5 anos): 5% do salário nominal" });
    expect(r.remuneracao.gts).toBe("479,36");
    // GHA continua só sobre o salário base
    expect(r.remuneracao.gratificao).toBe(sem.remuneracao.gratificao);
    // Hora: (9.587,10 + 1.438,07 + 479,36 + 1.260,46) ÷ 200 × 1,5
    expect(r.valores.horasExtras).toBe(95.74);
  });

  it("limita a 35% e arredonda para múltiplos de 5%", () => {
    expect(gts(pgcs.calculate({ ...parametros, percentualGts: 50 })).valor).toBe(3355.49);
    expect(gts(pgcs.calculate({ ...parametros, percentualGts: 12 })).valor).toBe(958.71);
  });

  it("entra no 13º salário", () => {
    const sem = pgcs.calculate({ ...parametros, folha: "decimoTerceiro" });
    const r = pgcs.calculate({ ...parametros, folha: "decimoTerceiro", percentualGts: 5 });
    expect(r.valores.bruto).toBeCloseTo(sem.valores.bruto + 479.36, 2);
  });
});

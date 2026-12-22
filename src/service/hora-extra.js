import { horaExtra, sobreaviso } from "@/data/pgcs";

const arredondar = (valor) => Math.round(valor * 100) / 100;

/** Formata minutos como "8h03". */
export function formatarMinutos(minutos) {
  const total = Math.max(Math.round(Number(minutos) || 0), 0);
  const horas = Math.floor(total / 60);
  const resto = String(total % 60).padStart(2, "0");
  return `${horas}h${resto}`;
}

/**
 * Valor das horas extras.
 * Hora normal = remuneração (salário + GHA + GTS + GFE + GFC) / divisor (200).
 * Valor = hora normal × (1 + adicional) × minutos / 60, arredondado só
 * no final (é o que confere com o contracheque).
 */
export function calcularHoraExtra({
  remuneracao,
  minutos,
  percentual,
  divisor = horaExtra.divisor,
}) {
  const min = Math.max(Number(minutos) || 0, 0);
  const valorHoraNormal = remuneracao / divisor;
  const valorHoraExtra = valorHoraNormal * (1 + percentual / 100);
  return {
    minutos: min,
    percentual,
    valorHoraNormal,
    valorHoraExtra,
    valor: arredondar((valorHoraExtra * min) / 60),
  };
}

/**
 * Valor do sobreaviso: 33% da hora normal × minutos / 60, arredondado só
 * no final, como na hora extra.
 */
export function calcularSobreaviso({ remuneracao, minutos, divisor = horaExtra.divisor }) {
  const min = Math.max(Number(minutos) || 0, 0);
  const valorHoraNormal = remuneracao / divisor;
  const valorHora = valorHoraNormal * (sobreaviso.percentual / 100);
  return {
    minutos: min,
    percentual: sobreaviso.percentual,
    valorHoraNormal,
    valorHora,
    valor: arredondar((valorHora * min) / 60),
  };
}

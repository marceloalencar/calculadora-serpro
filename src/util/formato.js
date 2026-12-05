const opcoesMoeda = { minimumFractionDigits: 2, maximumFractionDigits: 2 };

export function formatarNumero(valor) {
  return (valor ?? 0).toLocaleString("pt-BR", opcoesMoeda);
}

export function formatarMoeda(valor) {
  return `R$ ${formatarNumero(valor)}`;
}

export function formatarPercentual(fracao, casas = 2) {
  return `${(fracao * 100).toLocaleString("pt-BR", {
    maximumFractionDigits: casas,
  })}%`;
}

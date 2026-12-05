/**
 * Escolhe, numa lista de tabelas com `vigencia` ("AAAA-MM"), a que vale
 * na competência informada: a de vigência mais recente que não seja
 * posterior a ela. Sem competência, devolve a mais recente.
 */
export function porVigencia(lista, competencia) {
  const ordenada = [...lista].sort((a, b) => b.vigencia.localeCompare(a.vigencia));
  if (!competencia) return ordenada[0];
  return (
    ordenada.find((t) => t.vigencia <= competencia) ??
    ordenada[ordenada.length - 1]
  );
}

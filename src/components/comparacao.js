import { formatarMoeda, formatarNumero, formatarPercentual } from "@/util/formato";

// Cor da diferença: para proventos e totais, aumentar é bom (verde);
// para descontos, aumentar é ruim (vermelho).
function corDiferenca(linha) {
  if (linha.diferenca === 0 || linha.tipo === "info") return "text-gray-500";
  const bom = linha.tipo === "desconto" ? linha.diferenca < 0 : linha.diferenca > 0;
  return bom ? "text-emerald-600" : "text-red-600";
}

function Diferenca({ linha }) {
  if (linha.diferenca === 0) return <span className="text-gray-400">—</span>;
  const sinal = linha.diferenca > 0 ? "+" : "−";
  return (
    <span className={corDiferenca(linha)}>
      {sinal}
      {formatarNumero(Math.abs(linha.diferenca))}
      {linha.percentual !== null && (
        <span className="ml-1 hidden text-xs sm:inline">
          ({sinal}
          {formatarPercentual(Math.abs(linha.percentual), 1)})
        </span>
      )}
    </span>
  );
}

function Grupo({ titulo, linhas, ativa, destaque = false }) {
  const celula = (i) =>
    "py-2 pr-2 sm:pr-4 text-right tabular-nums whitespace-nowrap " +
    (ativa === i ? "bg-indigo-50/60 " : "");
  return (
    <tbody className="divide-y divide-gray-100">
      {titulo && (
        <tr>
          <th colSpan={4} scope="colgroup" className="pt-4 pb-1 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            {titulo}
          </th>
        </tr>
      )}
      {linhas.map((l) => (
        <tr key={l.rotulo} className={destaque ? "font-semibold" : ""}>
          <th scope="row" className="py-2 pr-2 sm:pr-4 text-left font-medium text-gray-900">
            {l.rotulo}
          </th>
          <td className={celula(0)}>{formatarNumero(l.valor1)}</td>
          <td className={celula(1)}>{formatarNumero(l.valor2)}</td>
          <td className="py-2 text-right tabular-nums whitespace-nowrap">
            <Diferenca linha={l} />
          </td>
        </tr>
      ))}
    </tbody>
  );
}

function Manchete({ liquido }) {
  if (liquido.diferenca === 0) {
    return <>As duas simulações têm o mesmo líquido.</>;
  }
  const maior = liquido.diferenca > 0;
  return (
    <>
      O líquido da Simulação 2 é{" "}
      <strong className={maior ? "text-emerald-600" : "text-red-600"}>
        {formatarMoeda(Math.abs(liquido.diferenca))}{" "}
        {maior ? "maior" : "menor"}
      </strong>{" "}
      que o da Simulação 1
      {liquido.percentual !== null &&
        ` (${formatarPercentual(Math.abs(liquido.percentual), 1)})`}
      .
    </>
  );
}

export default function Comparacao({ comparacao, ativa }) {
  return (
    <section className="mt-10 rounded-lg border-2 border-indigo-200 p-3 sm:p-4">
      <h2 className="text-base font-semibold text-gray-900">Comparação</h2>
      <p className="mt-1 text-sm text-gray-700">
        <Manchete liquido={comparacao.liquido} />
      </p>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-xs text-gray-500">
              <th scope="col" className="py-2 pr-2 sm:pr-4 text-left font-medium">Verba (R$)</th>
              <th scope="col" className="py-2 pr-2 sm:pr-4 text-right font-medium"><span className="hidden sm:inline">Simulação </span><span className="sm:hidden">Sim. </span>1</th>
              <th scope="col" className="py-2 pr-2 sm:pr-4 text-right font-medium"><span className="hidden sm:inline">Simulação </span><span className="sm:hidden">Sim. </span>2</th>
              <th scope="col" className="py-2 text-right font-medium"><span className="hidden sm:inline">Diferença (2 − 1)</span><span className="sm:hidden">Dif.</span></th>
            </tr>
          </thead>
          <Grupo titulo="Totais" linhas={comparacao.totais} ativa={ativa} destaque />
          <Grupo titulo="Proventos" linhas={comparacao.proventos} ativa={ativa} />
          <Grupo titulo="Descontos" linhas={comparacao.descontos} ativa={ativa} />
        </table>
      </div>
    </section>
  );
}

const botaoAcao =
  "rounded-md bg-white px-2.5 py-1.5 text-xs font-medium text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50";

// Liga a comparação, escolhe qual simulação editar e copia/inverte valores.
export default function SeletorSimulacao({
  comparar,
  alternarComparacao,
  ativa,
  setAtiva,
  acoes,
}) {
  return (
    <div className="mt-6 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <label className="flex items-center gap-2 text-sm font-medium text-gray-900">
        <input type="checkbox" checked={comparar} onChange={alternarComparacao} />
        Comparar com outra simulação
      </label>
      <p className="mt-1 text-xs text-gray-500">
        Monte dois cenários (por exemplo, nível atual e próximo nível, ou duas
        contribuições ao Serpros) e veja a diferença verba a verba.
      </p>

      {comparar && (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div role="tablist" aria-label="Simulação em edição" className="inline-flex rounded-md shadow-sm">
            {[0, 1].map((i) => (
              <button
                key={i}
                type="button"
                role="tab"
                aria-selected={ativa === i}
                onClick={() => setAtiva(i)}
                className={
                  "px-4 py-2 text-sm font-medium ring-1 ring-inset ring-gray-300 " +
                  (i === 0 ? "rounded-l-md " : "-ml-px rounded-r-md ") +
                  (ativa === i
                    ? "bg-indigo-600 text-white ring-indigo-600"
                    : "bg-white text-gray-700 hover:bg-gray-50")
                }
              >
                Editando: Simulação {i + 1}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button type="button" className={botaoAcao} onClick={acoes.copiar1para2}>
              Copiar 1 → 2
            </button>
            <button type="button" className={botaoAcao} onClick={acoes.copiar2para1}>
              Copiar 2 → 1
            </button>
            <button type="button" className={botaoAcao} onClick={acoes.inverter}>
              Inverter 1 ⇄ 2
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

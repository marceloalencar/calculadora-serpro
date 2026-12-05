import { periodos } from "@/data/periodos";

// Linha do tempo com o que mudou em cada período de referência.
export default function Periodos({ selecionados = [] }) {
  return (
    <section className="mt-12 border-t border-gray-900/10 pt-8">
      <h2 className="text-base font-semibold leading-7 text-gray-900">Períodos</h2>
      <p className="mt-1 text-sm text-gray-600">
        O que mudou em cada período de referência do simulador.
      </p>
      <ol className="mt-6 space-y-6 border-l-2 border-gray-200 pl-6">
        {periodos.map((p) => {
          const emUso = selecionados.includes(p.inicio);
          return (
            <li key={p.inicio} className="relative">
              <span
                className={
                  "absolute -left-[31px] top-1.5 h-3 w-3 rounded-full border-2 border-white " +
                  (emUso ? "bg-indigo-600" : "bg-gray-300")
                }
                aria-hidden="true"
              />
              <h3 className="text-sm font-semibold text-gray-900">
                {p.rotulo}
                {emUso && (
                  <span className="ml-2 rounded bg-indigo-50 px-1.5 py-0.5 text-xs font-medium text-indigo-700">
                    em uso
                  </span>
                )}
              </h3>
              <ul className="mt-1 list-disc space-y-1 pl-5 text-sm text-gray-600">
                {p.mudancas.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

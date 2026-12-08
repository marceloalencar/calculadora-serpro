import { formatarMoeda } from "@/util/formato";

// Faixa com os números principais, sempre visível acima das abas.
export default function Totais({ valores }) {
  const itens = [
    { rotulo: "Bruto", valor: valores.bruto, cor: "text-emerald-600" },
    { rotulo: "Descontos", valor: valores.descontos, cor: "text-red-600" },
    { rotulo: "Líquido", valor: valores.liquido, cor: "text-sky-700" },
    {
      rotulo: "Alimentação (cartão)",
      valor: valores.alimentacao,
      cor: "text-sky-700",
    },
  ];

  return (
    <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {itens.map(({ rotulo, valor, cor }) => (
        <div key={rotulo} className="rounded-lg border-2 border-slate-200 px-4 py-3">
          <dt className="text-xs font-medium text-gray-500">{rotulo}</dt>
          <dd className={`mt-1 text-lg font-semibold tabular-nums ${cor}`}>
            {formatarMoeda(valor)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

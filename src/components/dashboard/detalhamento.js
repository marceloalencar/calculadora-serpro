import { formatarMoeda } from "@/util/formato";

function Tabela({ titulo, itens, total, cor }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full text-sm">
        <caption className="mb-2 text-left text-base font-semibold text-gray-900">
          {titulo}
        </caption>
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs text-gray-500">
            <th scope="col" className="py-2 pr-4 font-medium">Verba</th>
            <th scope="col" className="py-2 pr-4 font-medium">Como é calculado</th>
            <th scope="col" className="py-2 text-right font-medium">Valor</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {itens.map((item) => (
            <tr key={item.rotulo}>
              <td className="py-2 pr-4 font-medium text-gray-900">{item.rotulo}</td>
              <td className="py-2 pr-4 text-xs text-gray-500">{item.regra}</td>
              <td className={`py-2 text-right font-semibold tabular-nums whitespace-nowrap ${cor}`}>
                {formatarMoeda(item.valor)}
              </td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-gray-200">
            <th scope="row" colSpan={2} className="py-2 text-left font-semibold text-gray-900">
              Total
            </th>
            <td className={`py-2 text-right font-bold tabular-nums whitespace-nowrap ${cor}`}>
              {formatarMoeda(total)}
            </td>
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

export default function Detalhamento({ detalhamento, valores }) {
  return (
    <div className="mt-2">
      <Tabela
        titulo="Proventos"
        itens={detalhamento.proventos}
        total={valores.bruto}
        cor="text-emerald-600"
      />
      <Tabela
        titulo="Descontos"
        itens={detalhamento.descontos}
        total={valores.descontos}
        cor="text-red-600"
      />

      <div className="mt-8">
        <h3 className="text-base font-semibold text-gray-900">Informações adicionais</h3>
        <dl className="mt-2 divide-y divide-gray-100 text-sm">
          {detalhamento.informacoes.map((info) => (
            <div key={info.rotulo} className="flex justify-between gap-4 py-2">
              <dt className="text-gray-600">{info.rotulo}</dt>
              <dd className="text-right font-medium text-gray-900 tabular-nums">
                {info.valor}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}

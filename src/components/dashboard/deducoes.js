import CardHeader from "../card-header";
import CardItem from "../card-item";

export default function Deducoes({ deducoes }) {
  return (
    <div className="py-2 px-4 m-2 border-2 rounded-lg border-slate-300">
      <CardHeader title="Deduções" subtitle="Detalhes das deduções" />
      <dd className="mt-1 font-semibold text-sm leading-6 sm:col-span-2 sm:mt-0 text-red-600 italic">
        {`R$ ${deducoes.resumo}`}
      </dd>

      <div className="mt-6 border-t border-gray-100">
        <dl className="divide-y divide-gray-100">
          <CardItem
            title={`IRPF (${deducoes.aliquotaIrpf}%):`}
            value={`R$ ${deducoes.irpf}`}
            colorClass="text-red-600"
          />

          {deducoes.irFerias !== "0,00" && (
            <CardItem
              title="IR sobre férias:"
              value={`R$ ${deducoes.irFerias}`}
              colorClass="text-red-600"
            />
          )}

          {deducoes.irPplr !== "0,00" && (
            <CardItem
              title="IR sobre a PPLR:"
              value={`R$ ${deducoes.irPplr}`}
              colorClass="text-red-600"
            />
          )}

          {deducoes.adiantamentoPplr !== "0,00" && (
            <CardItem
              title="PLR - adiantamento:"
              value={`R$ ${deducoes.adiantamentoPplr}`}
              colorClass="text-red-600"
            />
          )}

          <CardItem
            title="Alimentação (8%):"
            value={`R$ ${deducoes.deducaoAlimentacao}`}
            colorClass="text-red-600"
          />

          <CardItem
            title="INSS:"
            value={`R$ ${deducoes.inss}`}
            colorClass="text-red-600"
          />

          <CardItem
            title="Plano de Saúde:"
            value={`R$ ${deducoes.planoSaude}`}
            colorClass="text-red-600"
          />

          <CardItem
            title="Plano Odontológico:"
            value={`R$ ${deducoes.planoOdontologico}`}
            colorClass="text-red-600"
          />

          <CardItem
            title="Serpros:"
            value={`R$ ${deducoes.serpros}`}
            colorClass="text-red-600"
          />

          {deducoes.sindicato !== "0,00" && (
            <CardItem
              title="Sindicato:"
              value={`R$ ${deducoes.sindicato}`}
              colorClass="text-red-600"
            />
          )}

          {deducoes.outros !== "0,00" && (
            <CardItem
              title="Outros descontos:"
              value={`R$ ${deducoes.outros}`}
              colorClass="text-red-600"
            />
          )}
        </dl>
      </div>

      <div className="mt-2 border-t border-gray-100 pt-2 text-xs text-gray-500 space-y-1">
        <p>Base INSS: R$ {deducoes.baseInss}</p>
        <p>Base IRPF: R$ {deducoes.baseIrpf}</p>
        <p>Alíquota efetiva IRPF: {deducoes.aliquotaEfetivaIrpf}%</p>
        {deducoes.reducaoIrpf !== "0,00" && (
          <p>Redução Lei 15.270/2025: R$ {deducoes.reducaoIrpf}</p>
        )}
      </div>
    </div>
  );
}

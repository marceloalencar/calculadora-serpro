import CardHeader from "../card-header";
import CardItem from "../card-item";

export default function Remuneracao({ remuneracao }) {

    return ( <div className="py-2 px-4 m-2 border-2 rounded-lg border-slate-300">
    <CardHeader title="Remuneração" subtitle="Detalhes da remuneração" />
    <dd className="mt-1 font-semibold text-sm leading-6 sm:col-span-2 sm:mt-0 text-emerald-600 italic">
      {`R$ ${remuneracao.resumo}`}
    </dd>

    <div className="mt-6 border-t border-gray-100">
      <dl className="divide-y divide-gray-100">

        <CardItem
          title="Salário base:"
          value={`R$ ${remuneracao.base}`}
          colorClass="text-emerald-600"
        />

        <CardItem
          title={`Gratificação (${remuneracao.gratificacaoPerc}%):`}
          value={`R$ ${remuneracao.gratificao}`}
          colorClass="text-emerald-600"
        />

        {remuneracao.gts && remuneracao.gts !== "0,00" && (
          <CardItem
            title={`GTS (${remuneracao.gtsPerc}%):`}
            value={`R$ ${remuneracao.gts}`}
            colorClass="text-emerald-600"
          />
        )}

        <CardItem
          title={`GFE (${remuneracao.gfeIndex}):`}
          value={`R$ ${remuneracao.gfe}`}
          colorClass="text-emerald-600"
        />

        <CardItem
          title={`GFC (${remuneracao.gfcIndex}):`}
          value={`R$ ${remuneracao.gfc}`}
          colorClass="text-emerald-600"
        />

        {remuneracao.retroativo !== "0,00" && (
          <CardItem
            title="Retroativo:"
            value={`R$ ${remuneracao.retroativo}`}
            colorClass="text-emerald-600"
          />
        )}

        {remuneracao.horasExtras !== "0,00" && (
          <CardItem
            title="Horas extras:"
            value={`R$ ${remuneracao.horasExtras}`}
            colorClass="text-emerald-600"
          />
        )}

        {remuneracao.sobreaviso !== "0,00" && (
          <CardItem
            title="Sobreaviso:"
            value={`R$ ${remuneracao.sobreaviso}`}
            colorClass="text-emerald-600"
          />
        )}

        {remuneracao.ferias !== "0,00" && (
          <CardItem
            title="Férias (1/3, abono, reflexo):"
            value={`R$ ${remuneracao.ferias}`}
            colorClass="text-emerald-600"
          />
        )}

        {remuneracao.pplr !== "0,00" && (
          <CardItem
            title="PPLR:"
            value={`R$ ${remuneracao.pplr}`}
            colorClass="text-emerald-600"
          />
        )}

        {remuneracao.parcela13 !== "0,00" && (
          <CardItem
            title="13º - 1ª parcela:"
            value={`R$ ${remuneracao.parcela13}`}
            colorClass="text-emerald-600"
          />
        )}
      </dl>
    </div>
  </div>
  );
}

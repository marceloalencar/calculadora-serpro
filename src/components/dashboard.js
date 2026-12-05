"use client";

import { useState } from "react";
import Deducoes from "./dashboard/deducoes";
import Detalhamento from "./dashboard/detalhamento";
import Remuneracao from "./dashboard/remuneracao";
import Resumo from "./dashboard/resumo";
import Totais from "./dashboard/totais";

const ABAS = [
  { id: "resumo", rotulo: "Resumo" },
  { id: "detalhamento", rotulo: "Detalhamento" },
];

export default function Dashboard({ data }) {
  const [aba, setAba] = useState("resumo");

  // A folha do 13º tem poucas verbas: mostra direto o detalhamento
  if (data.folha === "decimoTerceiro") {
    return (
      <section className="mt-8">
        <Totais valores={data.valores} />
        <h3 className="mt-6 text-sm font-semibold text-gray-900">
          Folha do 13º salário (2ª parcela)
        </h3>
        <Detalhamento detalhamento={data.detalhamento} valores={data.valores} />
      </section>
    );
  }

  return (
    <section className="mt-8">
      <Totais valores={data.valores} />

      <div role="tablist" aria-label="Resultado" className="mt-6 flex border-b border-gray-200">
        {ABAS.map(({ id, rotulo }) => (
          <button
            key={id}
            type="button"
            role="tab"
            id={`aba-${id}`}
            aria-selected={aba === id}
            aria-controls={`painel-${id}`}
            onClick={() => setAba(id)}
            className={
              "-mb-px border-b-2 px-4 py-2 text-sm font-medium " +
              (aba === id
                ? "border-indigo-600 text-indigo-600"
                : "border-transparent text-gray-500 hover:text-gray-700")
            }
          >
            {rotulo}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`painel-${aba}`} aria-labelledby={`aba-${aba}`}>
        {aba === "resumo" ? (
          <div className="flex flex-wrap justify-center mt-4">
            <Remuneracao remuneracao={data.remuneracao} />
            <Deducoes deducoes={data.deducoes} />
            <Resumo data={data} />
          </div>
        ) : (
          <Detalhamento detalhamento={data.detalhamento} valores={data.valores} />
        )}
      </div>
    </section>
  );
}

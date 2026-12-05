import { programasPPLR } from "@/data/pplr";
import Campo, { Secao, classeInput, classeSelect } from "./campo";

const diasDoAno = (ano) => (ano % 4 === 0 ? 366 : 365);

// PPLR (participação nos lucros) na folha do mês do pagamento.
export default function PplrForm({
  pplrAno,
  pplrDias,
  pplrFaltas,
  pplrLucro,
  pplrForaDaFolha,
  atualizar,
}) {
  const programa = programasPPLR.find((p) => p.ano === Number(pplrAno));

  return (
    <Secao
      titulo="PPLR"
      subtitulo="Participação nos lucros, paga em geral em junho. Valores do Analista sem GFC: com função comissionada (GFC) a parcela variável é maior e o Serpro não publica a escala."
    >
      <Campo id="pplrAno" rotulo="Programa" largura="w-40">
        <select
          id="pplrAno"
          className={classeSelect}
          onChange={(e) => atualizar({ pplrAno: e.target.value })}
          value={pplrAno}
        >
          <option value="">Nenhuma</option>
          {programasPPLR.map((p) => (
            <option key={p.ano} value={p.ano}>
              {p.ano}
              {p.estimativa ? " (estimativa)" : ""}
            </option>
          ))}
        </select>
      </Campo>

      {programa && (
        <>
          <p className="col-span-2 text-xs text-gray-500 sm:col-span-6 sm:-mt-4 sm:order-last">
            PPLR {programa.ano}, paga em {programa.pagamento}
            {programa.estimativa ? ". Estimativa a partir do lucro informado." : "."}
          </p>
          <Campo id="pplrDias" rotulo="Dias no ano">
            <input
              id="pplrDias"
              type="number"
              min={0}
              max={diasDoAno(programa.ano)}
              step={1}
              placeholder={String(programa.diasNoAno ?? diasDoAno(programa.ano))}
              className={classeInput}
              onChange={(e) => atualizar({ pplrDias: e.target.value })}
              value={pplrDias}
            />
          </Campo>

          <Campo id="pplrFaltas" rotulo="Faltas">
            <input
              id="pplrFaltas"
              type="number"
              min={0}
              max={10}
              step={1}
              placeholder="0"
              className={classeInput}
              onChange={(e) => atualizar({ pplrFaltas: e.target.value })}
              value={pplrFaltas}
            />
          </Campo>

          {programa.estimativa && (
            <Campo id="pplrLucro" rotulo="Lucro (mi)">
              <input
                id="pplrLucro"
                type="number"
                min={0}
                step={1}
                placeholder={String(Math.round(programa.lucroLiquidoEstimado / 1e6))}
                className={classeInput}
                onChange={(e) => atualizar({ pplrLucro: e.target.value })}
                value={pplrLucro}
              />
            </Campo>
          )}

          <Campo id="pplrForaDaFolha" rotulo="Por fora">
            <input
              id="pplrForaDaFolha"
              type="checkbox"
              checked={pplrForaDaFolha}
              onChange={() => atualizar({ pplrForaDaFolha: !pplrForaDaFolha })}
            />
          </Campo>
        </>
      )}
    </Secao>
  );
}

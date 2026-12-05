import { percentualVariavelMaximo } from "@/data/serpros";
import Campo, { Secao, classeInput, classeSelect } from "./campo";

const PERCENTUAIS = Array.from(
  { length: percentualVariavelMaximo + 1 },
  (_, i) => i
);
const IDADE_ADESAO_PADRAO = 27;

export default function SerprosForm({ percentualSerpros, idadeSerpros, atualizar }) {
  // O Serpros está ativo quando há idade de adesão informada
  const checkSerpros = idadeSerpros !== undefined;

  function toggle() {
    atualizar(
      checkSerpros
        ? { percentualSerpros: undefined, idadeSerpros: undefined }
        : {
            percentualSerpros: percentualVariavelMaximo,
            idadeSerpros: IDADE_ADESAO_PADRAO,
          }
    );
  }

  return (
    <Secao titulo="Serpros PS-II" subtitulo="Previdência complementar">
      <Campo id="serpros" rotulo="Utiliza Serpros">
        <input
          id="serpros"
          type="checkbox"
          checked={checkSerpros}
          onChange={toggle}
        />
      </Campo>

      {checkSerpros && (
        <Campo id="percentualSerpros" rotulo="Contribuição variável">
          <select
            id="percentualSerpros"
            className={classeSelect}
            onChange={(e) =>
              atualizar({ percentualSerpros: Number(e.target.value) })
            }
            value={percentualSerpros}
          >
            {PERCENTUAIS.map((p) => (
              <option key={p} value={p}>
                {p}%
              </option>
            ))}
          </select>
        </Campo>
      )}

      {checkSerpros && (
        <Campo id="idadeSerpros" rotulo="Idade na adesão">
          <input
            id="idadeSerpros"
            type="number"
            min={18}
            max={65}
            className={classeInput}
            onChange={(e) => atualizar({ idadeSerpros: Number(e.target.value) })}
            value={idadeSerpros}
          />
        </Campo>
      )}
    </Secao>
  );
}

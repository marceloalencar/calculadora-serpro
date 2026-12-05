import { useState } from "react";
import { percentualVariavelMaximo } from "@/data/serpros";
import Campo, { Secao, classeInput, classeSelect } from "./campo";

const PERCENTUAIS = Array.from(
  { length: percentualVariavelMaximo + 1 },
  (_, i) => i
);

export default function SerprosForm({
  percentualSerpros,
  setPercentualSerpros,
  idadeSerpros,
  setIdadeSerpros,
}) {
  const [checkSerpros, setCheckSerpros] = useState(false);

  function toggle() {
    if (checkSerpros) {
      setPercentualSerpros(undefined);
      setIdadeSerpros(undefined);
    } else {
      setPercentualSerpros(percentualVariavelMaximo);
      setIdadeSerpros(27);
    }
    setCheckSerpros(!checkSerpros);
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
            onChange={(e) => setPercentualSerpros(Number(e.target.value))}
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
            onChange={(e) => setIdadeSerpros(Number(e.target.value))}
            value={idadeSerpros}
          />
        </Campo>
      )}
    </Secao>
  );
}

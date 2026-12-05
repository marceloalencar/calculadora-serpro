import { useState } from "react";
import Campo, { Secao, classeInput } from "./campo";

export default function PlanoSaudeForm({
  idade,
  setIdade,
  checkOdontologico,
  setCheckOdontologico,
}) {
  const [checkPlano, setCheckPlano] = useState(false);

  function togglePlano() {
    setIdade(checkPlano ? undefined : 36);
    setCheckPlano(!checkPlano);
  }

  return (
    <Secao titulo="Plano de saúde" subtitulo="PAS/Serpro: plano de saúde e odontológico do titular">
      <Campo id="plano_saude" chaveAjuda="planoSaude" rotulo="Utiliza plano">
        <input
          id="plano_saude"
          type="checkbox"
          checked={checkPlano}
          onChange={togglePlano}
        />
      </Campo>

      {checkPlano && (
        <Campo id="idade" rotulo="Idade">
          <input
            id="idade"
            type="number"
            min={0}
            className={classeInput}
            onChange={(e) => setIdade(e.target.value)}
            value={idade}
          />
        </Campo>
      )}

      <Campo id="plano_odontologico" chaveAjuda="odontologico" rotulo="Odontológico">
        <input
          id="plano_odontologico"
          type="checkbox"
          checked={checkOdontologico}
          onChange={() => setCheckOdontologico(!checkOdontologico)}
        />
      </Campo>
    </Secao>
  );
}

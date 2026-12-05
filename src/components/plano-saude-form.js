import Campo, { Secao, classeInput } from "./campo";

const IDADE_PADRAO = 36;

export default function PlanoSaudeForm({ idade, checkOdontologico, atualizar }) {
  // O plano está ativo quando há uma idade informada
  const checkPlano = idade !== undefined;

  return (
    <Secao titulo="Plano de saúde" subtitulo="PAS/Serpro: plano de saúde e odontológico do titular">
      <Campo id="plano_saude" chaveAjuda="planoSaude" rotulo="Utiliza plano">
        <input
          id="plano_saude"
          type="checkbox"
          checked={checkPlano}
          onChange={() =>
            atualizar({ idade: checkPlano ? undefined : IDADE_PADRAO })
          }
        />
      </Campo>

      {checkPlano && (
        <Campo id="idade" rotulo="Idade">
          <input
            id="idade"
            type="number"
            min={0}
            className={classeInput}
            onChange={(e) => atualizar({ idade: e.target.value })}
            value={idade}
          />
        </Campo>
      )}

      <Campo id="plano_odontologico" chaveAjuda="odontologico" rotulo="Odontológico">
        <input
          id="plano_odontologico"
          type="checkbox"
          checked={checkOdontologico}
          onChange={() => atualizar({ checkOdontologico: !checkOdontologico })}
        />
      </Campo>
    </Secao>
  );
}

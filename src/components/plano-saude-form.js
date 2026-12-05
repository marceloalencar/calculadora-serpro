import Campo, { Secao, classeInput } from "./campo";

const IDADE_PADRAO = 36;

export default function PlanoSaudeForm({ idade, pessoasOdontologico, atualizar }) {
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

      <Campo id="plano_odontologico" chaveAjuda="odontologico" rotulo="Odontológico (pessoas)">
        <input
          id="plano_odontologico"
          type="number"
          min={0}
          step={1}
          className={classeInput}
          onChange={(e) =>
            atualizar({
              pessoasOdontologico: Math.max(Math.floor(Number(e.target.value)), 0),
            })
          }
          value={pessoasOdontologico}
        />
      </Campo>
    </Secao>
  );
}

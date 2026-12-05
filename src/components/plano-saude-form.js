import Campo, { Secao, classeInput } from "./campo";

const IDADE_PADRAO = 36;
const MAX_DEPENDENTES = 6;

export default function PlanoSaudeForm({
  idade,
  idadesDependentesPlano = [],
  pessoasOdontologico,
  atualizar,
}) {
  // O plano está ativo quando há uma idade informada
  const checkPlano = idade !== undefined;
  const dependentes = idadesDependentesPlano;

  function alterarQuantidade(quantidade) {
    const n = Math.min(Math.max(Math.floor(Number(quantidade) || 0), 0), MAX_DEPENDENTES);
    atualizar({
      idadesDependentesPlano: Array.from({ length: n }, (_, i) => dependentes[i] ?? 0),
    });
  }

  function alterarIdade(indice, valor) {
    atualizar({
      idadesDependentesPlano: dependentes.map((v, i) => (i === indice ? valor : v)),
    });
  }

  return (
    <Secao titulo="Plano de saúde" subtitulo="PAS/Serpro: plano de saúde e odontológico">
      <Campo id="plano_saude" chaveAjuda="planoSaude" rotulo="Utiliza plano">
        <input
          id="plano_saude"
          type="checkbox"
          checked={checkPlano}
          onChange={() =>
            atualizar(
              checkPlano
                ? { idade: undefined, idadesDependentesPlano: [] }
                : { idade: IDADE_PADRAO }
            )
          }
        />
      </Campo>

      {checkPlano && (
        <Campo id="idade" rotulo="Idade do titular">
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

      {checkPlano && (
        <Campo id="dependentesPlano" rotulo="Dependentes no plano">
          <input
            id="dependentesPlano"
            type="number"
            min={0}
            max={MAX_DEPENDENTES}
            className={classeInput}
            onChange={(e) => alterarQuantidade(e.target.value)}
            value={dependentes.length}
          />
        </Campo>
      )}

      {checkPlano &&
        dependentes.map((valor, i) => (
          <Campo
            key={i}
            id={`idadeDependente${i}`}
            chaveAjuda="dependentesPlano"
            rotulo={`Idade dep. ${i + 1}`}
          >
            <input
              id={`idadeDependente${i}`}
              type="number"
              min={0}
              className={classeInput}
              onChange={(e) => alterarIdade(i, e.target.value)}
              value={valor}
            />
          </Campo>
        ))}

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

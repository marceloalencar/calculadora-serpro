import Campo, { Secao, classeInput } from "./campo";

const campoNumero = (id, rotulo, valor, atualizar, props = {}) => (
  <Campo key={id} id={id} rotulo={rotulo} largura={props.largura}>
    <input
      id={id}
      type="number"
      min={0}
      step={props.step ?? 1}
      max={props.max}
      placeholder="0"
      className={classeInput}
      onChange={(e) => atualizar({ [id]: e.target.value })}
      value={valor}
    />
  </Campo>
);

// Férias (adiantamento e mês de gozo) e 1ª parcela do 13º na folha mensal.
export default function FeriasForm({
  diasFerias,
  diasFeriasPeriodo,
  diasFeriasVendidos,
  mediaHorasExtrasFerias,
  primeiraParcela13,
  atualizar,
}) {
  return (
    <Secao
      titulo="Férias e 13º"
      subtitulo="O 1/3 e o abono são pagos no mês anterior às férias; o salário de férias, no mês em que elas acontecem"
    >
      {campoNumero("diasFeriasPeriodo", "Adiantamento: dias de férias", diasFeriasPeriodo, atualizar, { max: 30 })}
      {campoNumero("diasFeriasVendidos", "Adiantamento: dias vendidos", diasFeriasVendidos, atualizar, { max: 10 })}
      {(Number(diasFeriasPeriodo) > 0 || Number(diasFeriasVendidos) > 0) &&
        campoNumero(
          "mediaHorasExtrasFerias",
          "Média de horas extras (R$)",
          mediaHorasExtrasFerias,
          atualizar,
          { step: 0.01 }
        )}
      {campoNumero("diasFerias", "Dias de férias neste mês", diasFerias, atualizar, { max: 30 })}

      <Campo id="primeiraParcela13" rotulo="1ª parcela do 13º neste mês">
        <input
          id="primeiraParcela13"
          type="checkbox"
          checked={primeiraParcela13}
          onChange={() => atualizar({ primeiraParcela13: !primeiraParcela13 })}
        />
      </Campo>
    </Secao>
  );
}

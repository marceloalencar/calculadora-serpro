import Campo, { Secao, classeInput } from "./campo";

// Folha própria da 2ª parcela do 13º (paga em dezembro).
export default function DecimoTerceiroForm({ mediaVariaveis13, adiantamento13, atualizar }) {
  return (
    <Secao
      titulo="13º salário"
      subtitulo="2ª parcela: o 13º inteiro, com INSS, Serpros e IR calculados à parte, menos a 1ª parcela já paga"
    >
      <Campo id="mediaVariaveis13" rotulo="Média de variáveis (R$)">
        <input
          id="mediaVariaveis13"
          type="number"
          min={0}
          step={0.01}
          placeholder="0,00"
          className={classeInput}
          onChange={(e) => atualizar({ mediaVariaveis13: e.target.value })}
          value={mediaVariaveis13}
        />
      </Campo>
      <Campo id="adiantamento13" rotulo="1ª parcela recebida (R$)">
        <input
          id="adiantamento13"
          type="number"
          min={0}
          step={0.01}
          placeholder="metade"
          className={classeInput}
          onChange={(e) => atualizar({ adiantamento13: e.target.value })}
          value={adiantamento13}
        />
      </Campo>
    </Secao>
  );
}

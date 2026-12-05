"use client";

import { PGCS } from "@/service/pgcs";
import { useEffect, useState } from "react";
import Campo, { Secao, classeInput, classeSelect } from "./campo";
import PlanoSaudeForm from "./plano-saude-form";
import SerprosForm from "./serpros-form";

const pgcs = new PGCS();

const FONTES = [
  {
    rotulo: "Tabelas salariais (Portal da Transparência Serpro)",
    url: "https://www.transparencia.serpro.gov.br/acesso-a-informacao/servidores/carreiras",
  },
  {
    rotulo: "Regulamentos do plano de saúde PAS/Serpro",
    url: "https://www.passerpro.qualirede.com.br/regulamentos/",
  },
  { rotulo: "Serpros - Plano PS-II", url: "https://semprecomvoce.serpros.com.br/" },
];

export default function CalcForm({ setData }) {
  const [nivel, setNivel] = useState(101);
  const [degrau, setDegrau] = useState("A");
  const [classe, setClasse] = useState("Classe I");
  const [gfeIndex, setGfeIndex] = useState(0);
  const [gfcIndex, setGfcIndex] = useState(0);
  const [dependentes, setDependentes] = useState(0);
  const [checkAlimentacao, setChekAlimentacao] = useState(true);

  const [checkSindicato, setCheckSindicato] = useState(false);
  const [percentualSindicato, setPercentualSindicato] = useState(
    pgcs.percentualSindicatoPadrao
  );
  const [outrosDescontos, setOutrosDescontos] = useState("");

  const [idade, setIdade] = useState(undefined);
  const [checkOdontologico, setCheckOdontologico] = useState(false);
  const [percentualSerpros, setPercentualSerpros] = useState(undefined);
  const [idadeSerpros, setIdadeSerpros] = useState(undefined);

  const [reajuste, setReajuste] = useState("");

  useEffect(() => {
    const result = pgcs.calculate({
      nivel,
      degrau,
      classe,
      reajuste,
      gfeIndex,
      gfcIndex,
      idade,
      percentualSerpros,
      idadeSerpros,
      checkAlimentacao,
      checkOdontologico,
      dependentes,
      checkSindicato,
      percentualSindicato,
      outrosDescontos,
    });
    setData(result);
  }, [
    nivel,
    degrau,
    classe,
    setData,
    reajuste,
    gfeIndex,
    gfcIndex,
    idade,
    percentualSerpros,
    idadeSerpros,
    checkAlimentacao,
    checkOdontologico,
    dependentes,
    checkSindicato,
    percentualSindicato,
    outrosDescontos,
  ]);

  return (
    <form onSubmit={(e) => e.preventDefault()}>
      <div className="space-y-12">
        <div className="border-b border-gray-900/10 pb-2">
          <h1 className="text-base font-semibold leading-7 text-gray-900">
            SERPRO - Analista PGCS (8h)
          </h1>
          <p className="mt-1 text-sm leading-6 text-gray-600">
            Simulador de salário. Clique no <strong>?</strong> ao lado de cada
            campo para ver como ele entra no cálculo.
          </p>
          <p className="mt-1 text-xs text-red-500">
            Os valores calculados aqui não podem ser considerados 100% corretos
            devido a possíveis erros nos cálculos, arredondamentos, mudanças nas
            fórmulas e nos valores de alíquotas de impostos e gratificações.
            Não me responsabilizo por eventuais diferenças entre a simulação e
            os valores reais.
          </p>
          <ul className="mt-2 space-y-1">
            {FONTES.map((fonte) => (
              <li key={fonte.url}>
                <a
                  className="text-xs text-blue-500 hover:underline"
                  target="_blank"
                  rel="noreferrer"
                  href={fonte.url}
                >
                  {fonte.rotulo}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <Secao titulo="Carreira" subtitulo="Posição na tabela salarial">
          <Campo id="nivel" rotulo="Nível">
            <select
              id="nivel"
              className={classeSelect}
              onChange={(e) => setNivel(Number(e.target.value))}
              value={nivel}
            >
              {pgcs.niveis.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </Campo>

          <Campo id="degrau" rotulo="Degrau">
            <select
              id="degrau"
              className={classeSelect}
              onChange={(e) => setDegrau(e.target.value)}
              value={degrau}
            >
              {pgcs.degraus.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </Campo>

          <Campo id="classe" rotulo="Gratificação" largura="w-32">
            <select
              id="classe"
              className={classeSelect}
              onChange={(e) => setClasse(e.target.value)}
              value={classe}
            >
              {pgcs.gratificaoes.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </Campo>
        </Secao>

        <Secao titulo="Funções e benefícios" subtitulo="Gratificações de função, dependentes e alimentação">
          <Campo id="gfe" rotulo="GFE">
            <select
              id="gfe"
              className={classeSelect}
              onChange={(e) => setGfeIndex(Number(e.target.value))}
              value={gfeIndex}
            >
              {pgcs.gfe.map((_, index) => (
                <option key={index}>{index}</option>
              ))}
            </select>
          </Campo>

          <Campo id="gfc" rotulo="GFC">
            <select
              id="gfc"
              className={classeSelect}
              onChange={(e) => setGfcIndex(Number(e.target.value))}
              value={gfcIndex}
            >
              {pgcs.gfc.map((_, index) => (
                <option key={index}>{index}</option>
              ))}
            </select>
          </Campo>

          <Campo id="dependentes" rotulo="Dependentes (IR)">
            <input
              id="dependentes"
              type="number"
              min={0}
              className={classeInput}
              onChange={(e) => setDependentes(Math.max(Number(e.target.value), 0))}
              value={dependentes}
            />
          </Campo>

          <Campo id="alimentacao" rotulo="Alimentação">
            <input
              id="alimentacao"
              type="checkbox"
              checked={checkAlimentacao}
              onChange={() => setChekAlimentacao(!checkAlimentacao)}
            />
          </Campo>
        </Secao>

        <PlanoSaudeForm
          idade={idade}
          setIdade={setIdade}
          checkOdontologico={checkOdontologico}
          setCheckOdontologico={setCheckOdontologico}
        />

        <SerprosForm
          percentualSerpros={percentualSerpros}
          setPercentualSerpros={setPercentualSerpros}
          idadeSerpros={idadeSerpros}
          setIdadeSerpros={setIdadeSerpros}
        />

        <Secao titulo="Outros descontos" subtitulo="Sindicato, consignados e demais descontos em folha">
          <Campo id="sindicato" rotulo="Sindicato">
            <input
              id="sindicato"
              type="checkbox"
              checked={checkSindicato}
              onChange={() => setCheckSindicato(!checkSindicato)}
            />
          </Campo>

          {checkSindicato && (
            <Campo id="percentualSindicato" chaveAjuda="sindicato" rotulo="Sindicato (%)">
              <input
                id="percentualSindicato"
                type="number"
                min={0}
                max={10}
                step={0.1}
                className={classeInput}
                onChange={(e) => setPercentualSindicato(e.target.value)}
                value={percentualSindicato}
              />
            </Campo>
          )}

          <Campo id="outrosDescontos" rotulo="Outros (R$)" largura="w-32">
            <input
              id="outrosDescontos"
              type="number"
              min={0}
              step={0.01}
              placeholder="0,00"
              className={classeInput}
              onChange={(e) => setOutrosDescontos(e.target.value)}
              value={outrosDescontos}
            />
          </Campo>
        </Secao>

        <Secao titulo="Simulação" subtitulo="Parâmetros hipotéticos">
          <Campo id="reajuste" rotulo="Reajuste (%)">
            <input
              id="reajuste"
              type="number"
              min={0}
              className={classeInput}
              onChange={(e) => setReajuste(Number(e.target.value))}
              value={reajuste}
            />
          </Campo>
        </Secao>
      </div>
    </form>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { parametrosPadrao } from "@/data/parametros-padrao";
import { PGCS } from "@/service/pgcs";
import { compararSimulacoes } from "@/service/comparacao";
import Cabecalho from "./cabecalho";
import Comparacao from "./comparacao";
import Dashboard from "./dashboard";
import Periodos from "./periodos";
import CalcForm from "./form";
import SeletorSimulacao from "./seletor-simulacao";

const pgcs = new PGCS();

export default function Calculator() {
  const [simulacoes, setSimulacoes] = useState([
    parametrosPadrao,
    parametrosPadrao,
  ]);
  const [ativa, setAtiva] = useState(0);
  const [comparar, setComparar] = useState(false);

  const resultados = useMemo(
    () => simulacoes.map((parametros) => pgcs.calculate(parametros)),
    [simulacoes]
  );

  const comparacao = useMemo(
    () => (comparar ? compararSimulacoes(resultados[0], resultados[1]) : null),
    [comparar, resultados]
  );

  function atualizar(parcial) {
    setSimulacoes((atual) =>
      atual.map((p, i) => (i === ativa ? { ...p, ...parcial } : p))
    );
  }

  function alternarComparacao() {
    if (comparar) {
      setComparar(false);
      setAtiva(0);
    } else {
      // A simulação 2 começa igual à 1, pronta para ser alterada
      setSimulacoes((atual) => [atual[0], atual[0]]);
      setComparar(true);
      setAtiva(1);
    }
  }

  const acoes = {
    copiar1para2: () => setSimulacoes((a) => [a[0], a[0]]),
    copiar2para1: () => setSimulacoes((a) => [a[1], a[1]]),
    inverter: () => setSimulacoes((a) => [a[1], a[0]]),
  };

  return (
    <div>
      <Link
        href={"https://github.com/marceloalencar/calculadora-serpro"}
        className="github_banner"
      >
        View on GitHub
      </Link>

      <Cabecalho />

      <SeletorSimulacao
        comparar={comparar}
        alternarComparacao={alternarComparacao}
        ativa={ativa}
        setAtiva={setAtiva}
        acoes={acoes}
      />

      <CalcForm parametros={simulacoes[ativa]} atualizar={atualizar} />

      {comparacao && <Comparacao comparacao={comparacao} ativa={ativa} />}

      {comparar && (
        <h2 className="mt-10 text-base font-semibold text-gray-900">
          Resultado da Simulação {ativa + 1}
        </h2>
      )}
      <Dashboard data={resultados[ativa]} />

      <Periodos
        selecionados={(comparar ? simulacoes : [simulacoes[0]]).map((p) => p.periodo)}
      />
    </div>
  );
}

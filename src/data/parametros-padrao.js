import { periodoMaisRecente } from "./periodos";

// Valores iniciais de uma simulação.
export const parametrosPadrao = {
  periodo: periodoMaisRecente,
  nivel: 101,
  degrau: "A",
  classe: "Classe I",
  gfeIndex: 0,
  gfcIndex: 0,
  dependentes: 0,
  checkAlimentacao: true,
  checkSindicato: false,
  percentualSindicato: 1.5,
  outrosDescontos: "",
  idade: undefined,
  idadesDependentesPlano: [],
  pessoasOdontologico: 0,
  percentualSerpros: undefined,
  idadeSerpros: undefined,
  minutosHoraExtra50: "",
  minutosHoraExtra100: "",
  reajuste: "",
  retroativoMeses: "",
  diasFerias: "",
  diasFeriasPeriodo: "",
  diasFeriasVendidos: "",
  mediaHorasExtrasFerias: "",
};

"use client";

import { PGCS } from "@/service/pgcs";
import Campo, { Secao, classeInput, classeSelect } from "./campo";
import { formatarMinutos } from "@/service/hora-extra";
import DecimoTerceiroForm from "./decimo-terceiro-form";
import FeriasForm from "./ferias-form";
import PplrForm from "./pplr-form";
import PlanoSaudeForm from "./plano-saude-form";
import SerprosForm from "./serpros-form";

const pgcs = new PGCS();

// Formulário controlado: os valores vêm de `parametros` e cada alteração
// é enviada a `atualizar` como um objeto parcial.
export default function CalcForm({ parametros, atualizar }) {
  const {
    nivel,
    degrau,
    classe,
    gfeIndex,
    gfcIndex,
    dependentes,
    checkAlimentacao,
    tiquetesDezembro,
    checkSindicato,
    cotaNegocial,
    percentualSindicato,
    outrosDescontos,
    idade,
    idadesDependentesPlano,
    pessoasOdontologico,
    percentualSerpros,
    idadeSerpros,
    minutosHoraExtra50,
    minutosHoraExtra100,
    minutosSobreaviso,
    reajuste,
    periodo,
    retroativoMeses,
    diasTrabalhados,
    folha,
    diasFerias,
    diasFeriasPeriodo,
    diasFeriasVendidos,
    mediaHorasExtrasFerias,
    primeiraParcela13,
    mediaVariaveis13,
    adiantamento13,
    avos13,
    pplrAno,
    pplrDias,
    pplrFaltas,
    pplrLucro,
    pplrForaDaFolha,
    percentualGts,
  } = parametros;
  const mensal = folha !== "decimoTerceiro";
  const periodoAtual = pgcs.periodos.find((p) => p.inicio === periodo);
  const retroativo = periodoAtual?.retroativo;

  return (
    <form onSubmit={(e) => e.preventDefault()} className="mt-8">
      <div className="space-y-12">
        <Secao titulo="Período" subtitulo="Mês de referência das tabelas salariais e de impostos">
          <Campo id="periodo" rotulo="Período de referência" largura="w-56">
            <select
              id="periodo"
              className={classeSelect}
              onChange={(e) => atualizar({ periodo: e.target.value })}
              value={periodo}
            >
              {pgcs.periodos.map((p) => (
                <option key={p.inicio} value={p.inicio}>
                  {p.rotulo}
                </option>
              ))}
            </select>
          </Campo>

          <Campo id="folha" rotulo="Folha" largura="w-56">
            <select
              id="folha"
              className={classeSelect}
              onChange={(e) => atualizar({ folha: e.target.value })}
              value={folha}
            >
              <option value="mensal">Mensal</option>
              <option value="decimoTerceiro">13º salário (2ª parcela)</option>
            </select>
          </Campo>

          {mensal && (
            <Campo id="diasTrabalhados" rotulo="Dias trabalhados no mês">
              <input
                id="diasTrabalhados"
                type="number"
                min={1}
                max={30}
                step={1}
                placeholder="30"
                className={classeInput}
                onChange={(e) => atualizar({ diasTrabalhados: e.target.value })}
                value={diasTrabalhados}
              />
            </Campo>
          )}
        </Secao>

        <Secao titulo="Carreira" subtitulo="Posição na tabela salarial">
          <Campo id="nivel" rotulo="Nível">
            <select
              id="nivel"
              className={classeSelect}
              onChange={(e) => atualizar({ nivel: Number(e.target.value) })}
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
              onChange={(e) => atualizar({ degrau: e.target.value })}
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
              onChange={(e) => atualizar({ classe: e.target.value })}
              value={classe}
            >
              {pgcs.gratificaoes.map((value) => (
                <option key={value}>{value}</option>
              ))}
            </select>
          </Campo>

          <Campo id="percentualGts" rotulo="GTS">
            <select
              id="percentualGts"
              className={classeSelect}
              onChange={(e) => atualizar({ percentualGts: Number(e.target.value) })}
              value={percentualGts ?? 0}
            >
              {pgcs.percentuaisGts.map((value) => (
                <option key={value} value={value}>
                  {value}%
                </option>
              ))}
            </select>
          </Campo>
        </Secao>

        <Secao titulo="Funções e benefícios" subtitulo="Gratificações de função, dependentes e alimentação">
          <Campo id="gfe" rotulo="GFE">
            <select
              id="gfe"
              className={classeSelect}
              onChange={(e) => atualizar({ gfeIndex: Number(e.target.value) })}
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
              onChange={(e) => atualizar({ gfcIndex: Number(e.target.value) })}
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
              onChange={(e) => atualizar({ dependentes: Math.max(Number(e.target.value), 0) })}
              value={dependentes}
            />
          </Campo>

          {mensal && (
            <Campo id="alimentacao" rotulo="Alimentação">
              <input
                id="alimentacao"
                type="checkbox"
                checked={checkAlimentacao}
                onChange={() => atualizar({ checkAlimentacao: !checkAlimentacao })}
              />
            </Campo>
          )}

          {mensal && checkAlimentacao && (
            <Campo id="tiquetesDezembro" rotulo="Tíquetes extras (dez.)">
              <input
                id="tiquetesDezembro"
                type="checkbox"
                checked={Boolean(tiquetesDezembro)}
                onChange={() => atualizar({ tiquetesDezembro: !tiquetesDezembro })}
              />
            </Campo>
          )}
        </Secao>

        {mensal && (
          <PlanoSaudeForm
            idade={idade}
            idadesDependentesPlano={idadesDependentesPlano}
            pessoasOdontologico={pessoasOdontologico}
            atualizar={atualizar}
          />
        )}

        <SerprosForm
          percentualSerpros={percentualSerpros}
          idadeSerpros={idadeSerpros}
          atualizar={atualizar}
        />

        {!mensal && (
          <DecimoTerceiroForm
            mediaVariaveis13={mediaVariaveis13}
            adiantamento13={adiantamento13}
            avos13={avos13}
            atualizar={atualizar}
          />
        )}

        {mensal && (
          <FeriasForm
            diasFerias={diasFerias}
            diasFeriasPeriodo={diasFeriasPeriodo}
            diasFeriasVendidos={diasFeriasVendidos}
            mediaHorasExtrasFerias={mediaHorasExtrasFerias}
            primeiraParcela13={primeiraParcela13}
            atualizar={atualizar}
          />
        )}

        {mensal && (
          <PplrForm
            pplrAno={pplrAno}
            pplrDias={pplrDias}
            pplrFaltas={pplrFaltas}
            pplrLucro={pplrLucro}
            pplrForaDaFolha={pplrForaDaFolha}
            atualizar={atualizar}
          />
        )}

        {mensal && (
          <Secao titulo="Horas extras e sobreaviso" subtitulo="Informe a quantidade em minutos">
            {[
              { id: "minutosHoraExtra50", rotulo: "50% (minutos)", valor: minutosHoraExtra50 },
              { id: "minutosHoraExtra100", rotulo: "100% (minutos)", valor: minutosHoraExtra100 },
              { id: "minutosSobreaviso", rotulo: "Sobreaviso (minutos)", valor: minutosSobreaviso },
            ].map(({ id, rotulo, valor }) => (
              <Campo key={id} id={id} rotulo={rotulo}>
                <input
                  id={id}
                  type="number"
                  min={0}
                  step={1}
                  placeholder="0"
                  className={classeInput}
                  onChange={(e) => atualizar({ [id]: e.target.value })}
                  value={valor}
                />
                {Number(valor) > 0 && (
                  <p className="mt-1 text-xs text-gray-500">= {formatarMinutos(valor)}</p>
                )}
              </Campo>
            ))}
          </Secao>
        )}

        {mensal && (
          <Secao titulo="Outros descontos" subtitulo="Sindicato, consignados e demais descontos em folha">
            <Campo id="sindicato" rotulo="Sindicato">
              <input
                id="sindicato"
                type="checkbox"
                checked={checkSindicato}
                onChange={() => atualizar({ checkSindicato: !checkSindicato })}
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
                  onChange={(e) => atualizar({ percentualSindicato: e.target.value })}
                  value={percentualSindicato}
                />
              </Campo>
            )}

            {periodoAtual?.cotaNegocial && (
              <Campo id="cotaNegocial" rotulo="Custeio sindical do ACT">
                <input
                  id="cotaNegocial"
                  type="checkbox"
                  checked={Boolean(cotaNegocial)}
                  onChange={() => atualizar({ cotaNegocial: !cotaNegocial })}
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
                onChange={(e) => atualizar({ outrosDescontos: e.target.value })}
                value={outrosDescontos}
              />
            </Campo>
          </Secao>
        )}

        <Secao titulo="Reajuste e retroativo" subtitulo="Reajuste hipotético e diferenças pagas com atraso">
          <Campo id="reajuste" rotulo="Reajuste (%)">
            <input
              id="reajuste"
              type="number"
              min={0}
              className={classeInput}
              onChange={(e) => atualizar({ reajuste: e.target.value === "" ? "" : Number(e.target.value) })}
              value={reajuste}
            />
          </Campo>

          {mensal && (retroativo || Number(reajuste) > 0) && (
            <Campo id="retroativoMeses" rotulo="Meses de retroativo" largura="w-64">
              <input
                id="retroativoMeses"
                type="number"
                min={0}
                max={24}
                step={1}
                placeholder="0"
                className={classeInput}
                onChange={(e) => atualizar({ retroativoMeses: e.target.value })}
                value={retroativoMeses}
              />
              <p className="mt-1 text-xs text-gray-500">
                {retroativo
                  ? `Neste período: ${retroativo.descricao} (${retroativo.meses} meses).`
                  : "Estimativa: o atraso depende de quando o acordo for assinado."}
              </p>
            </Campo>
          )}
        </Secao>
      </div>
    </form>
  );
}

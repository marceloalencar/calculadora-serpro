import { ajuda } from "@/data/ajuda";
import Ajuda from "./ajuda";

export const classeInput =
  "block w-full rounded-md border-0 px-3.5 py-2 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 placeholder:text-gray-400 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6";

export const classeSelect =
  "block w-full rounded-md border-0 py-1.5 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 focus:ring-2 focus:ring-inset focus:ring-indigo-600 sm:text-sm sm:leading-6";

// Bloco de um campo do formulário: rótulo + ícone de ajuda + controle.
export default function Campo({ id, rotulo, chaveAjuda, children, largura = "w-28" }) {
  const info = ajuda[chaveAjuda ?? id];
  return (
    <div className="sm:col-span-1">
      <div className="flex items-start text-sm font-medium leading-6 text-gray-900">
        <label htmlFor={id}>{rotulo}</label>
        {info && <Ajuda texto={info.texto} fonte={info.fonte} />}
      </div>
      <div className={`mt-2 ${largura}`}>{children}</div>
    </div>
  );
}

export function Secao({ titulo, subtitulo, children }) {
  return (
    <div className="border-b border-gray-900/10 pb-12">
      <h2 className="text-base font-semibold leading-7 text-gray-900">{titulo}</h2>
      {subtitulo && (
        <p className="mt-1 text-sm leading-6 text-gray-600">{subtitulo}</p>
      )}
      <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-6">
        {children}
      </div>
    </div>
  );
}

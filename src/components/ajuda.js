"use client";

import { useEffect, useId, useRef, useState } from "react";

// Ícone "?" que abre uma explicação curta, com link opcional para a fonte.
// Abre ao clicar (bom no celular); fecha ao clicar fora ou com Esc.
export default function Ajuda({ texto, fonte }) {
  const [aberto, setAberto] = useState(false);
  const ref = useRef(null);
  const id = useId();

  useEffect(() => {
    if (!aberto) return;
    const fecharFora = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setAberto(false);
    };
    const fecharEsc = (e) => e.key === "Escape" && setAberto(false);
    document.addEventListener("mousedown", fecharFora);
    document.addEventListener("keydown", fecharEsc);
    return () => {
      document.removeEventListener("mousedown", fecharFora);
      document.removeEventListener("keydown", fecharEsc);
    };
  }, [aberto]);

  if (!texto) return null;

  return (
    <span ref={ref} className="relative inline-block ml-1 mt-1 shrink-0">
      <button
        type="button"
        aria-label="Ajuda"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto(!aberto)}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-gray-200 text-[10px] font-bold text-gray-600 hover:bg-indigo-100 hover:text-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        ?
      </button>
      {aberto && (
        <span
          id={id}
          role="tooltip"
          className="absolute left-0 top-6 z-20 block w-64 rounded-md border border-gray-200 bg-white p-3 text-xs font-normal leading-5 text-gray-700 shadow-lg"
        >
          {texto}
          {fonte && (
            <a
              href={fonte.url}
              target="_blank"
              rel="noreferrer"
              className="mt-2 block text-indigo-600 hover:underline"
            >
              Fonte: {fonte.rotulo}
            </a>
          )}
        </span>
      )}
    </span>
  );
}

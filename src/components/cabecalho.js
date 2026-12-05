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

export default function Cabecalho() {
  return (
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
  );
}

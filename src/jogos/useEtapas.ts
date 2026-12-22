import { useLocation, useNavigate, useSearchParams } from 'react-router'

export type Etapa = 'experiencia' | 'estatisticas' | 'notas' | 'fim'

/** A etapa da avaliação fica na URL (?etapa=notas): o voltar do navegador e do celular volta uma etapa. */
export function useEtapas(etapas: Etapa[]) {
  const [parametros] = useSearchParams()
  const { state } = useLocation() as { state: { de?: Etapa } | null }
  const navegar = useNavigate()
  const etapa = etapas.find((opcao) => opcao === parametros.get('etapa')) ?? etapas[0]
  const indice = etapas.indexOf(etapa)
  const anterior = etapas[indice - 1]

  const irPara = (nova: Etapa) => navegar({ search: `?etapa=${nova}` }, { state: { de: etapa } })

  function voltar() {
    if (state?.de === anterior) navegar(-1)
    else navegar({ search: `?etapa=${anterior}` }, { replace: true })
  }

  return { etapa, irPara, avancar: () => irPara(etapas[indice + 1]), voltar: anterior && voltar }
}

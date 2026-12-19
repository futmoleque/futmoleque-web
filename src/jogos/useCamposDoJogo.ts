import { useState } from 'react'
import type { Notificacao } from '../componentes/notificacoes.ts'
import { camposVazios, errosDaApi, temErroDeCampo, vagasSugeridas, type CamposDoJogo, type ErrosDoJogo } from './campos.ts'

/**
 * Estado do formulário do jogo. Enquanto as vagas forem a sugestão (2 x por lado + 2), mudar o formato
 * atualiza as vagas; depois que a pessoa digita as vagas, ficam as dela.
 */
export function useCamposDoJogo(iniciais: CamposDoJogo = camposVazios()) {
  const [campos, setCampos] = useState(iniciais)
  const [erros, setErros] = useState<ErrosDoJogo>({})

  function mudar(parcial: Partial<CamposDoJogo>) {
    setCampos((atuais) => {
      const novos = { ...atuais, ...parcial }
      const eraSugestao = atuais.vagas === String(vagasSugeridas(Number(atuais.jogadoresPorLado)))
      if (parcial.jogadoresPorLado && eraSugestao) novos.vagas = String(vagasSugeridas(Number(parcial.jogadoresPorLado)))
      return novos
    })
    // O erro some do campo assim que a pessoa mexe nele.
    setErros((atuais) => Object.fromEntries(Object.entries(atuais).filter(([campo]) => !(campo in parcial) && !(campo === 'hora' && 'minuto' in parcial))))
  }

  return { campos, erros, setErros, mudar, setCampos }
}

/** Erro ao salvar: os de campo vão para os campos; os outros (409, 403, fora do ar) voltam como notificação. */
export function tratarErroDoJogo(erro: unknown, setErros: (erros: ErrosDoJogo) => void, titulo: string): Notificacao | null {
  const erros = errosDaApi(erro)
  if (temErroDeCampo(erros)) {
    setErros(erros)
    return null
  }
  return { tipo: 'erro', titulo, mensagem: erro instanceof Error ? erro.message : 'Tente de novo.' }
}

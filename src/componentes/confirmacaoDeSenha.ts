import { useState } from 'react'

/** Confere a senha com a confirmação antes de enviar; a confirmação nunca vai para a API. */
export function useConfirmacaoDeSenha() {
  const [diferentes, setDiferentes] = useState(false)
  return {
    erro: diferentes ? 'As senhas não são iguais.' : undefined,
    confere(senha: string, confirmacao: string) {
      setDiferentes(senha !== confirmacao)
      return senha === confirmacao
    },
  }
}

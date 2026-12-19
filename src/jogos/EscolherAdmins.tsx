import type { UseMutationResult } from '@tanstack/react-query'
import { useState, type FormEvent } from 'react'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import type { JogadorNoJogo } from './api.ts'
import { avisoDeErro, rotuloDaPosicao } from './detalhes.ts'

export type Candidato = { id: string; nome: string; posicao: JogadorNoJogo['posicao']; organizador: boolean; administrador: boolean }

type Props = {
  candidatos: Candidato[]
  /** PUT dos admins (no avulso solto ou no mensal), com os ids escolhidos (sem o organizador). */
  salvar: UseMutationResult<unknown, Error, string[]>
  /** "Valem para o mensal e todos os jogos dele." ou "Valem para este avulso." */
  ajuda: string
  aoFechar: () => void
}

/** Selecionar admins (só admin): caixas de marcar; o organizador fica sempre marcado e travado. */
export default function EscolherAdmins({ candidatos, salvar, ajuda, aoFechar }: Props) {
  const [marcados, setMarcados] = useState(() => new Set(candidatos.filter((pessoa) => pessoa.administrador && !pessoa.organizador).map((pessoa) => pessoa.id)))
  const notificar = useNotificar()

  function marcar(id: string, ligado: boolean) {
    const novos = new Set(marcados)
    if (ligado) novos.add(id)
    else novos.delete(id)
    setMarcados(novos)
  }

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    salvar.mutate([...marcados], {
      onSuccess: () => {
        notificar({ tipo: 'sucesso', titulo: 'Admins salvos', mensagem: 'Os admins escolhidos já podem gerir a pelada.' })
        aoFechar()
      },
      onError: (erro) => notificar(avisoDeErro('Não deu para salvar os admins', erro)),
    })
  }

  return (
    <form className="cartao painel-lateral" aria-labelledby="titulo-admins" onSubmit={enviar}>
      <header className="painel-lateral__cabeca">
        <div>
          <span className="eyebrow">Administradores</span>
          <h2 id="titulo-admins">Selecionar admins</h2>
        </div>
        <button type="button" className="botao-texto painel-lateral__fechar" onClick={aoFechar}>
          Fechar
        </button>
      </header>
      <p className="painel-lateral__ajuda">{ajuda} Admins editam, convidam, ajustam a presença e removem jogadores.</p>
      <ul className="escolher-admins">
        {candidatos.map((pessoa) => (
          <li key={pessoa.id}>
            <label className="escolher-admins__linha">
              <input
                type="checkbox"
                className="escolher-admins__marcar"
                checked={pessoa.organizador || marcados.has(pessoa.id)}
                disabled={pessoa.organizador}
                onChange={(evento) => marcar(pessoa.id, evento.target.checked)}
              />
              <span className="escolher-admins__caixa" aria-hidden="true" />
              <span className="escolher-admins__nome">
                <strong>{pessoa.nome}</strong>
                <small>{rotuloDaPosicao(pessoa.posicao)}</small>
              </span>
              {pessoa.organizador && (
                <span className="selo selo--dourado selo--com-icone">
                  <Icone nome="coroa" className="icone icone--mini" />
                  Organizador
                </span>
              )}
            </label>
          </li>
        ))}
      </ul>
      <button type="submit" className="botao botao--dourado" disabled={salvar.isPending}>
        {salvar.isPending ? 'Salvando...' : 'Salvar admins'}
      </button>
    </form>
  )
}

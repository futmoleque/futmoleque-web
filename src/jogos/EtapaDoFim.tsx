import Icone from '../componentes/Icone.tsx'
import type { ParticipanteDaAvaliacao } from './api.ts'
import { fechaAs } from './avaliacao.ts'

type Props = {
  /** Os que ainda estão sem nota minha. */
  faltam: ParticipanteDaAvaliacao[]
  terminaEm: string | null
  erro: string | null
  enviando: boolean
  salvarAssimMesmo: () => void
}

/** Etapa 4: o obrigado e o que vem depois ou, se faltar nota, quantos faltam. */
export default function EtapaDoFim({ faltam, terminaEm, erro, enviando, salvarAssimMesmo }: Props) {
  const completa = faltam.length === 0
  return (
    <section className="avaliar__recado">
      <span className="avaliar__marca">
        <Icone nome={completa ? 'visto' : 'estrela'} />
      </span>
      {completa ? (
        <>
          <h2>É isso, fim de papo! Obrigado por avaliar.</h2>
          <p>
            Um admin pode encerrar as avaliações e publicar o ranking a qualquer momento.
            {terminaEm && ` Se ninguém publicar, ele sai sozinho às ${fechaAs(terminaEm)}.`}
          </p>
        </>
      ) : (
        <>
          <h2>{faltam.length === 1 ? 'Falta 1 jogador' : `Faltam ${faltam.length} jogadores`}</h2>
          <p>
            Sem nota ainda: {nomes(faltam)}. Sua avaliação só fica completa com a nota de todos.
          </p>
        </>
      )}
      <p>Suas notas são secretas: ninguém vê quem deu qual nota.</p>
      {erro && (
        <p className="aviso aviso--erro" role="alert">
          {erro}
        </p>
      )}
      {!completa && (
        <button type="button" className="link-da-tela" disabled={enviando} onClick={salvarAssimMesmo}>
          Salvar assim mesmo
        </button>
      )}
    </section>
  )
}

const NOMES_NA_TELA = 3

/** "Bia, Caio, Duda e mais 4" */
function nomes(jogadores: ParticipanteDaAvaliacao[]) {
  const primeiros = jogadores.slice(0, NOMES_NA_TELA).map(({ nome }) => nome)
  const resto = jogadores.length - primeiros.length
  return resto ? `${primeiros.join(', ')} e mais ${resto}` : primeiros.join(', ')
}

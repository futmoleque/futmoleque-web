import { Link } from 'react-router'
import Escudo from '../componentes/Escudo.tsx'
import Icone from '../componentes/Icone.tsx'
import type { JogoResumo } from './api.ts'
import { fechaAs } from './avaliacao.ts'
import { falaDoCartao } from './falaDoCartao.ts'
import { dataEHora, seloDaPresenca, type SeloDaPresenca } from './formato.ts'
import type { Momento } from './momento.ts'
import { RelogioCompacto } from './RelogioDoJogo.tsx'
import { useMomentoDoJogo } from './useMomentoDoJogo.ts'
import { useRelogioDoJogo } from './useRelogioDoJogo.ts'

/**
 * Próximas peladas, uma por linha: escudo e nome, data e horário em destaque (com o relógio no dia do jogo), local e um selo.
 * O selo é a presença antes do jogo e, depois dele, a avaliação ("Avalie até 11:00 · 21/12", que fecha 24 h depois de abrir).
 * O botão leva à ação do pós-jogo, quando há uma; senão, aos detalhes.
 */
export default function ListaDeJogos({ jogos }: { jogos: JogoResumo[] }) {
  return (
    <ul className="lista-de-jogos">
      {jogos.map((jogo) => (
        <LinhaDoJogo key={jogo.id} jogo={jogo} />
      ))}
    </ul>
  )
}

function seloDoMomento(jogo: JogoResumo, { tipo }: Momento): SeloDaPresenca {
  switch (tipo) {
    case 'convite':
    case 'antes':
      return seloDaPresenca(jogo.minhaPresenca, jogo)
    case 'lancamento':
      return { texto: jogo.souAdministrador ? 'Feche as estatísticas' : 'Aguardando a votação', tom: jogo.souAdministrador ? 'ambar' : 'escuro' }
    case 'avaliar':
      return { texto: `Avalie até ${fechaAs(jogo.avaliacao.terminaEm ?? jogo.fim)}`, tom: 'ambar' }
    case 'aguardando':
      return jogo.jaAvaliei ? { texto: 'Avaliação enviada', tom: 'verde' } : { texto: 'Em avaliação', tom: 'escuro' }
    case 'encerrada':
      return { texto: 'Aguardando o ranking', tom: 'ambar' }
    case 'publicado':
      return { texto: 'Ranking publicado', tom: 'azul' }
    case 'cancelado':
      return { texto: 'Cancelado', tom: 'escuro' }
    default:
      return { texto: `${jogo.confirmados}/${jogo.vagas} jogadores`, tom: 'escuro' }
  }
}

const ESTADOS: Partial<Record<Momento['tipo'], string>> = { cancelado: ' linha-do-jogo--cancelado', aoVivo: ' linha-do-jogo--ao-vivo' }
const POS_JOGO: Momento['tipo'][] = ['lancamento', 'avaliar', 'encerrada', 'publicado']

function LinhaDoJogo({ jogo }: { jogo: JogoResumo }) {
  const relogio = useRelogioDoJogo(jogo)
  const momento = useMomentoDoJogo(jogo)
  const selo = seloDoMomento(jogo, momento)
  const fala = falaDoCartao(jogo, momento)
  const acao = POS_JOGO.includes(momento.tipo) && fala.para ? { para: fala.para, texto: fala.botao } : null
  return (
    <li className={`linha-do-jogo${ESTADOS[momento.tipo] ?? ''}`}>
      <Icone nome="campo" className="linha-do-jogo__marca" />
      <Escudo className="linha-do-jogo__escudo" />
      <div className="linha-do-jogo__nome">
        <strong>{jogo.nome}</strong>
        <span>{jogo.tipo === 'mensal' ? 'Mensal' : jogo.nomeDoMensal ? `Avulso · ${jogo.nomeDoMensal}` : 'Avulso'}</span>
      </div>
      <div className="linha-do-jogo__quando">
        <strong>{dataEHora(jogo.inicio)}</strong>
        <RelogioCompacto estado={relogio} />
        <span>
          <Icone nome="local" className="icone icone--mini" />
          {jogo.local}
        </span>
      </div>
      <span className={`selo selo--${selo.tom}`}>{selo.texto}</span>
      <Link to={acao?.para ?? `/jogos/${jogo.id}`} className={`botao ${acao ? 'botao--dourado' : 'botao--contorno'} botao--pequeno linha-do-jogo__detalhes`}>
        {acao?.texto ?? 'Ver detalhes da pelada'}
      </Link>
    </li>
  )
}

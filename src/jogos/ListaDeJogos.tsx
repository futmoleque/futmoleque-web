import { Link } from 'react-router'
import Escudo from '../componentes/Escudo.tsx'
import Icone from '../componentes/Icone.tsx'
import type { JogoResumo } from './api.ts'
import { avaliacaoNoCartao, fechaAs } from './avaliacao.ts'
import { dataEHora, seloDaPresenca, type SeloDaPresenca } from './formato.ts'
import { RelogioCompacto } from './RelogioDoJogo.tsx'
import { useRelogioDoJogo } from './useRelogioDoJogo.ts'

/**
 * Próximas peladas, uma por linha: escudo e nome, data e horário em destaque (com o relógio no dia do jogo), local,
 * o selo da presença e "Ver detalhes da pelada". Depois do fim, com a avaliação aberta, o selo vira o prazo
 * ("Avalie até 11:00 · 21/12", o prazo é no dia seguinte) e o botão leva à avaliação; já avaliado, "Avaliação enviada"; publicado, "Ver resultados".
 * O "escudo vs escudo" entra quando houver sorteio de times.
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

function classeDaLinha(fase: string) {
  if (fase === 'cancelado') return 'linha-do-jogo linha-do-jogo--cancelado'
  if (fase === 'aoVivo') return 'linha-do-jogo linha-do-jogo--ao-vivo'
  return 'linha-do-jogo'
}

type Acao = { texto: string; para: string; dourada?: boolean }

/** O selo e o botão do cartão: os da avaliação, quando houver; senão, a presença e "Ver detalhes da pelada". */
function seloEAcao(jogo: JogoResumo, cancelado: boolean): { selo: SeloDaPresenca; acao: Acao } {
  const pagina = `/jogos/${jogo.id}`
  const detalhes = { texto: 'Ver detalhes da pelada', para: pagina }
  const prazo = jogo.avaliacao?.terminaEm ? fechaAs(jogo.avaliacao.terminaEm) : ''
  switch (avaliacaoNoCartao(jogo)) {
    case 'avaliar':
      return { selo: { texto: `Avalie até ${prazo}`, tom: 'ambar' }, acao: { texto: 'Avaliar jogadores', para: `${pagina}?aba=avaliacao`, dourada: true } }
    case 'enviada':
      return { selo: { texto: 'Avaliação enviada', tom: 'verde' }, acao: detalhes }
    case 'resultados':
      return { selo: { texto: 'Ranking publicado', tom: 'azul' }, acao: { texto: 'Ver resultados', para: `${pagina}?aba=resultados`, dourada: true } }
  }
  return { selo: cancelado ? { texto: 'Cancelado', tom: 'escuro' } : seloDaPresenca(jogo.minhaPresenca, jogo), acao: detalhes }
}

function LinhaDoJogo({ jogo }: { jogo: JogoResumo }) {
  const relogio = useRelogioDoJogo(jogo)
  const { selo, acao } = seloEAcao(jogo, relogio.fase === 'cancelado')
  return (
    <li className={classeDaLinha(relogio.fase)}>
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
      <Link to={acao.para} className={`botao ${acao.dourada ? 'botao--dourado' : 'botao--contorno'} botao--pequeno linha-do-jogo__detalhes`}>
        {acao.texto}
      </Link>
    </li>
  )
}

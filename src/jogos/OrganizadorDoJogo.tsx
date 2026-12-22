import { useState } from 'react'
import Folha from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import { useAvaliacoesDoOrganizador, type Jogo } from './api.ts'
import Avatar from './Avatar.tsx'
import EstadoDaLista from './EstadoDaLista.tsx'
import { dataCurta } from './formato.ts'

/** Quem organiza e o que acharam dos jogos dessa pessoa (comentários sem o nome de quem escreveu). */
export default function OrganizadorDoJogo({ jogo }: { jogo: Jogo }) {
  const [aberta, setAberta] = useState(false)
  const { id, nome, avaliacoes } = jogo.organizador
  const noJogo = jogo.jogadores.find((jogador) => jogador.id === id)
  const quantas = Number(avaliacoes)

  return (
    <section className="bloco organizador" aria-label="Organizador">
      <div className="organizador__quem">
        <Avatar usuarioId={id} nome={nome} foto={noJogo?.fotoAtualizadaEm} posicao={noJogo?.posicao} />
        <span>
          <strong>{nome}</strong>
          <small>Organizador</small>
        </span>
      </div>
      {quantas ? (
        <button type="button" className="linha-grande" onClick={() => setAberta(true)}>
          {quantas === 1 ? 'Ver 1 avaliação sobre este organizador' : `Ver ${quantas} avaliações sobre este organizador`}
          <Icone nome="avancar" />
        </button>
      ) : (
        <p className="linha-grande linha-grande--apagada">Nenhuma avaliação sobre este organizador</p>
      )}
      {aberta && <AvaliacoesDoOrganizador jogoId={jogo.id} aoFechar={() => setAberta(false)} />}
    </section>
  )
}

function AvaliacoesDoOrganizador({ jogoId, aoFechar }: { jogoId: string; aoFechar: () => void }) {
  const avaliacoes = useAvaliacoesDoOrganizador(jogoId)
  const dados = avaliacoes.data
  return (
    <Folha titulo="Avaliações do organizador" aoFechar={aoFechar}>
      <EstadoDaLista consulta={avaliacoes} vazia={false} marca="estrela" ajuda="">
        {dados && (
          <>
            <ul className="opinioes" aria-label="Resumo">
              <li>
                <Icone nome="positiva" />
                <strong>{Number(dados.positivas)}</strong> {Number(dados.positivas) === 1 ? 'positiva' : 'positivas'}
              </li>
              <li>
                <Icone nome="negativa" />
                <strong>{Number(dados.negativas)}</strong> {Number(dados.negativas) === 1 ? 'negativa' : 'negativas'}
              </li>
            </ul>
            <ul className="comentarios" aria-label="Comentários">
              {dados.comentarios.map((comentario, indice) => (
                // Sem id no contrato: a lista não muda de ordem enquanto a folha está aberta.
                <li key={indice}>
                  <Icone nome={comentario.positiva ? 'positiva' : 'negativa'} />
                  <div>
                    <p>{comentario.comentario}</p>
                    <small>
                      {comentario.jogo} · {dataCurta(comentario.data)}
                    </small>
                  </div>
                </li>
              ))}
            </ul>
          </>
        )}
      </EstadoDaLista>
    </Folha>
  )
}

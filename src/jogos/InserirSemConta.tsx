import { useState, type FormEvent } from 'react'
import { ErroDaApi } from '../api/cliente.ts'
import { POSICOES, type Posicao } from '../cadastro/passos.ts'
import CampoDoForm from '../componentes/CampoDoForm.tsx'
import Folha from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useInserirSemConta, useSemConta, type SemConta } from './api.ts'
import { rotuloDaPosicao } from './detalhes.ts'

const NOME_MINIMO = 2
const NOME_MAXIMO = 40

/** "Inserir quem não está no FutMoleque" (só admin): link embaixo das listas ou, na tela Convidar, botão com a explicação. */
export default function InserirSemConta({ jogoId, comExplicacao = false }: { jogoId: string; comExplicacao?: boolean }) {
  const [aberta, setAberta] = useState(false)
  return (
    <>
      <button type="button" className={comExplicacao ? 'botao-inserir' : 'link-da-tela'} onClick={() => setAberta(true)}>
        Inserir quem não está no FutMoleque
        <Icone nome="avancar" />
      </button>
      {comExplicacao && <p className="botao-inserir__explicacao">Quem ainda não tem conta entra no jogo pelo nome.</p>}
      {aberta && <FolhaSemConta jogoId={jogoId} aoFechar={() => setAberta(false)} />}
    </>
  )
}

function FolhaSemConta({ jogoId, aoFechar }: { jogoId: string; aoFechar: () => void }) {
  const inserir = useInserirSemConta(jogoId)
  const notificar = useNotificar()
  const [nome, setNome] = useState('')
  const [posicao, setPosicao] = useState<Posicao | null>(null)
  const [erros, setErros] = useState<{ nome?: string; posicao?: string }>({})

  function enviar(evento: FormEvent) {
    evento.preventDefault()
    const limpo = nome.trim().replace(/\s+/g, ' ')
    const faltas = {
      nome: limpo.length < NOME_MINIMO ? 'Escreva o nome, com 2 letras ou mais.' : undefined,
      posicao: posicao ? undefined : 'Escolha a posição.',
    }
    setErros(faltas)
    if (faltas.nome || faltas.posicao) return
    inserir
      .mutateAsync({ nome: limpo, posicao })
      .then(() => {
        aoFechar()
        notificar({ tipo: 'sucesso', titulo: 'Jogador inserido', mensagem: `${limpo} está na lista do jogo.` })
      })
      .catch(() => {})
  }

  const repetir = (jogador: SemConta) => {
    setErros({})
    setNome(jogador.nome)
    setPosicao(jogador.posicao)
  }

  return (
    <Folha titulo="Inserir jogador" aoFechar={aoFechar}>
      <p>Para quem vai jogar e ainda não tem conta. Conta como os outros na partida: tem estatísticas e recebe notas, mas não avalia.</p>
      <JaJogaramAqui jogoId={jogoId} aoEscolher={repetir} />
      <form className="formulario-sem-conta" onSubmit={enviar} noValidate>
        <CampoDoForm rotulo="Nome" nome="nome-sem-conta" erro={erros.nome}>
          {(atributos) => <input {...atributos} value={nome} maxLength={NOME_MAXIMO} autoComplete="off" onChange={(evento) => setNome(evento.target.value)} />}
        </CampoDoForm>
        <fieldset className="campo opcoes">
          <legend className="campo__rotulo">Posição</legend>
          <div className="opcoes__lista">
            {POSICOES.map((opcao) => (
              <label key={opcao.valor} className="opcao">
                <input type="radio" name="posicao-sem-conta" checked={posicao === opcao.valor} onChange={() => setPosicao(opcao.valor)} />
                <span>{opcao.rotulo}</span>
              </label>
            ))}
          </div>
          {erros.posicao && (
            <span className="campo__erro" role="alert">
              {erros.posicao}
            </span>
          )}
        </fieldset>
        {inserir.error && (
          <p className="aviso aviso--erro" role="alert">
            {mensagemDoErro(inserir.error)}
          </p>
        )}
        <button type="submit" className="botao botao--grande botao--dourado" disabled={inserir.isPending}>
          {inserir.isPending ? 'Um instante...' : 'Inserir no jogo'}
        </button>
      </form>
    </Folha>
  )
}

/** Quem não tem conta e já jogou neste mensal: um toque preenche a folha (o mesmo nome soma no ranking do ano). */
function JaJogaramAqui({ jogoId, aoEscolher }: { jogoId: string; aoEscolher: (jogador: SemConta) => void }) {
  const jogadores = useSemConta(jogoId).data ?? []
  if (!jogadores.length) return null
  return (
    <section className="ja-jogaram" aria-label="Já jogaram aqui">
      <h3>Já jogaram aqui</h3>
      <ul>
        {jogadores.map((jogador) => (
          <li key={jogador.usuarioId}>
            <button type="button" aria-label={`${jogador.nome}, ${rotuloDaPosicao(jogador.posicao)}`} onClick={() => aoEscolher(jogador)}>
              {jogador.nome} <small>{jogador.posicao}</small>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}

function mensagemDoErro(erro: Error) {
  if (!(erro instanceof ErroDaApi)) return 'A API está fora do ar. Tente de novo.'
  return erro.status === 403 ? 'Só os admins inserem jogadores.' : erro.message
}

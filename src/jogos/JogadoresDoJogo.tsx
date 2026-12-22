import { useState } from 'react'
import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useAdicionarAoJogo, useAdminsDoJogo, useNovoCodigoDoJogo, type Jogo } from './api.ts'
import ConvidarJogadores from './ConvidarJogadores.tsx'
import { avisoDeErro, avulsoSolto } from './detalhes.ts'
import EscolherAdmins from './EscolherAdmins.tsx'
import LinkDeConvite from './LinkDeConvite.tsx'
import ListasDoJogo from './ListasDoJogo.tsx'
import SolicitacoesPendentes from './SolicitacoesPendentes.tsx'

type Painel = 'convidar' | 'admins' | null

type Props = {
  jogo: Jogo
  /** Admin, do começo ao fim do jogo: chave da presença, menu ⋮, convidar e admins. */
  podeGerir: boolean
  /** Antes do início: o link de convite do avulso solto ainda vale. */
  aberto: boolean
}

/** Aba Jogadores: as quatro listas e, para admin, Convidar e Selecionar admins num painel ao lado. */
export default function JogadoresDoJogo({ jogo, podeGerir, aberto }: Props) {
  const [painel, setPainel] = useState<Painel>(null)
  const alternar = (qual: Painel) => setPainel(painel === qual ? null : qual)
  const solto = avulsoSolto(jogo)

  return (
    <div className="jogadores-do-jogo">
      {podeGerir && (
        <div className="jogadores-do-jogo__barra" role="toolbar" aria-label="Ações dos admins">
          <button type="button" className="botao botao--pequeno botao--dourado" aria-expanded={painel === 'convidar'} onClick={() => alternar('convidar')}>
            <Icone nome="adicionar" className="icone icone--mini" />
            Convidar
          </button>
          {solto ? (
            <button type="button" className="botao botao--pequeno botao--contorno" aria-expanded={painel === 'admins'} onClick={() => alternar('admins')}>
              <Icone nome="coroa" className="icone icone--mini" />
              Selecionar admins
            </button>
          ) : (
            <Link to={`/mensais/${jogo.mensalId}`} className="botao botao--pequeno botao--contorno" title="Os admins do jogo são os do mensal">
              <Icone nome="coroa" className="icone icone--mini" />
              Admins do mensal
            </Link>
          )}
        </div>
      )}
      {podeGerir && solto && <SolicitacoesPendentes peladaId={jogo.id} />}
      <div className={painel ? 'pagina-do-jogo__corpo pagina-do-jogo__corpo--com-painel' : 'pagina-do-jogo__corpo'}>
        <ListasDoJogo jogo={jogo} podeGerir={podeGerir} />
        {podeGerir && painel === 'convidar' && <ConvidarNoJogo jogo={jogo} comLink={aberto && solto} aoFechar={() => setPainel(null)} />}
        {podeGerir && painel === 'admins' && <AdminsDoAvulso jogo={jogo} aoFechar={() => setPainel(null)} />}
      </div>
    </div>
  )
}

/** Convidar no jogo: a busca por apelido e, no avulso solto antes do início, o link. Também na súmula, durante o jogo. */
export function ConvidarNoJogo({ jogo, comLink, aoFechar }: { jogo: Jogo; comLink: boolean; aoFechar: () => void }) {
  const adicionar = useAdicionarAoJogo(jogo.id)
  const novoCodigo = useNovoCodigoDoJogo(jogo.id)
  const notificar = useNotificar()
  const gerarCodigoNovo = () =>
    novoCodigo.mutate(undefined, {
      onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Código novo gerado', mensagem: 'O link anterior deixou de valer.' }),
      onError: (erro) => notificar(avisoDeErro('Não deu para gerar o código', erro)),
    })

  return (
    <ConvidarJogadores destino="jogo" adicionar={adicionar} jaEstao={jogo.jogadores.map((jogador) => jogador.id)} aoFechar={aoFechar}>
      {comLink && jogo.codigoConvite ? (
        <>
          <LinkDeConvite codigo={jogo.codigoConvite} aoGerarNovo={gerarCodigoNovo} gerando={novoCodigo.isPending} />
          <p className="painel-lateral__ajuda">Com um código novo, o link anterior deixa de valer.</p>
        </>
      ) : (
        !avulsoSolto(jogo) && <p className="painel-lateral__ajuda">O link de convite do mensal fica na página do mensal.</p>
      )}
    </ConvidarJogadores>
  )
}

function AdminsDoAvulso({ jogo, aoFechar }: { jogo: Jogo; aoFechar: () => void }) {
  const salvar = useAdminsDoJogo(jogo.id)
  const candidatos = jogo.jogadores.map((jogador) => ({
    id: jogador.id,
    nome: jogador.nome,
    posicao: jogador.posicao,
    organizador: jogador.origem === 'organizador',
    administrador: jogador.administrador,
  }))
  return <EscolherAdmins candidatos={candidatos} salvar={salvar} ajuda="Valem para este avulso." aoFechar={aoFechar} />
}

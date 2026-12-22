import { useState } from 'react'
import Folha from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useAdicionarAoMensal, useAdminsDoMensal, useMembros, useNovoCodigoDoMensal, useRemoverDoMensal, type MembroDoMensal, type Mensal } from './api.ts'
import ConvidarJogadores from './ConvidarJogadores.tsx'
import { avisoDeErro } from './detalhes.ts'
import EscolherAdmins from './EscolherAdmins.tsx'
import LinkDeConvite from './LinkDeConvite.tsx'
import ListaDeMembros from './ListaDeMembros.tsx'
import type { AcaoDoMenu } from './MenuDaLinha.tsx'

type Painel = 'convidar' | 'admins' | null

/**
 * Mensalistas na página do mensal: a lista (aberta para os admins; Ver lista para os outros) e o link de convite; para os admins,
 * remover e o menu ⋮ (tornar ou tirar admin) de cada um e os painéis Convidar (busca por apelido) e Selecionar admins.
 */
export default function MensalistasDoMensal({ mensal }: { mensal: Mensal }) {
  const admin = mensal.souAdministrador
  const [comLista, setComLista] = useState(admin)
  const [painel, setPainel] = useState<Painel>(null)
  const membros = useMembros(mensal.id, comLista || painel !== null)
  const novoCodigo = useNovoCodigoDoMensal(mensal.id)
  const gestao = useGestaoDoMensal(mensal.id, membros.data ?? [])
  const alternar = (qual: Painel) => setPainel(painel === qual ? null : qual)

  return (
    <>
      <section className="cartao secao-da-home" aria-labelledby="titulo-mensalistas">
        <header className="secao-da-home__cabeca">
          <h2 id="titulo-mensalistas">Mensalistas · {mensal.mensalistas}</h2>
          <button type="button" className="acao-dourada botao-texto" aria-expanded={comLista} onClick={() => setComLista(!comLista)}>
            {comLista ? 'Esconder' : 'Ver lista'}
          </button>
        </header>
        {admin && (
          <div className="jogadores-do-jogo__barra" role="toolbar" aria-label="Ações dos admins">
            <button type="button" className="botao botao--pequeno botao--dourado" aria-expanded={painel === 'convidar'} onClick={() => alternar('convidar')}>
              <Icone nome="adicionar" className="icone icone--mini" />
              Convidar
            </button>
            <button type="button" className="botao botao--pequeno botao--contorno" aria-expanded={painel === 'admins'} onClick={() => alternar('admins')}>
              <Icone nome="coroa" className="icone icone--mini" />
              Selecionar admins
            </button>
          </div>
        )}
        {comLista && <ListaDeMembros consulta={membros} total={Number(mensal.mensalistas)} gestao={admin ? gestao : undefined} semTitulo />}
        {mensal.codigoConvite && <LinkDeConvite codigo={mensal.codigoConvite} aoGerarNovo={() => novoCodigo.mutate()} gerando={novoCodigo.isPending} />}
      </section>
      {admin && painel === 'convidar' && <ConvidarNoMensal mensal={mensal} membros={membros.data ?? []} aoFechar={() => setPainel(null)} />}
      {admin && painel === 'admins' &&
        (membros.data ? <AdminsDoMensal mensal={mensal} membros={membros.data} aoFechar={() => setPainel(null)} /> : <p className="estado-da-lista">Carregando...</p>)}
    </>
  )
}

function ConvidarNoMensal({ mensal, membros, aoFechar }: { mensal: Mensal; membros: MembroDoMensal[]; aoFechar: () => void }) {
  const adicionar = useAdicionarAoMensal(mensal.id)
  return (
    <Folha titulo="Convidar" aoFechar={aoFechar}>
      <ConvidarJogadores destino="mensal" adicionar={adicionar} jaEstao={membros.map((membro) => membro.id)}>
        <p className="painel-lateral__ajuda">Quem entra vira mensalista e vai para os jogos que ainda não começaram.</p>
      </ConvidarJogadores>
    </Folha>
  )
}

function AdminsDoMensal({ mensal, membros, aoFechar }: { mensal: Mensal; membros: MembroDoMensal[]; aoFechar: () => void }) {
  const salvar = useAdminsDoMensal(mensal.id)
  const candidatos = membros.map((membro) => ({
    id: membro.id,
    nome: membro.nome,
    posicao: membro.posicao,
    organizador: membro.papel === 'organizador',
    administrador: membro.papel !== 'mensalista',
  }))
  return (
    <Folha titulo="Selecionar admins" aoFechar={aoFechar}>
      <EscolherAdmins candidatos={candidatos} salvar={salvar} ajuda="Valem para o mensal e todos os jogos dele." aoFechar={aoFechar} />
    </Folha>
  )
}

/** O que o admin faz com cada mensalista (o organizador fica de fora): remover do mensal e, no menu ⋮, tornar ou tirar admin. */
function useGestaoDoMensal(mensalId: string, membros: MembroDoMensal[]) {
  const remover = useRemoverDoMensal(mensalId)
  const admins = useAdminsDoMensal(mensalId)
  const notificar = useNotificar()
  const escolhidos = membros.filter((membro) => membro.papel === 'administrador').map((membro) => membro.id)

  const trocarAdmin = (membro: MembroDoMensal) => {
    const ehAdmin = membro.papel === 'administrador'
    admins.mutate(ehAdmin ? escolhidos.filter((id) => id !== membro.id) : [...escolhidos, membro.id], {
      onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Admins atualizados', mensagem: `${membro.nome} ${ehAdmin ? 'deixou de ser' : 'agora é'} admin.` }),
      onError: (erro) => notificar(avisoDeErro('Não deu para trocar os admins', erro)),
    })
  }

  const removerDe = (membro: MembroDoMensal) => {
    if (membro.papel === 'organizador') return undefined
    return {
      rotulo: 'Remover do mensal',
      pergunta: `Remover ${membro.nome} do mensal? Sai dos jogos que ainda não começaram.`,
      executar: () =>
        remover.mutate(membro.id, {
          onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Mensalista removido', mensagem: `${membro.nome} saiu do mensal.` }),
          onError: (erro) => notificar(avisoDeErro('Não deu para remover', erro)),
        }),
    }
  }

  const acoesDe = (membro: MembroDoMensal): AcaoDoMenu[] =>
    membro.papel === 'organizador' ? [] : [{ rotulo: membro.papel === 'administrador' ? 'Tirar admin' : 'Tornar admin', executar: () => trocarAdmin(membro) }]

  return { removerDe, acoesDe }
}

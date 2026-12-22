import { useState } from 'react'
import Folha, { FolhaDeConfirmacao } from '../componentes/Folha.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useAdminsDoJogo, useCancelarJogo, type Jogo } from './api.ts'
import { avisoDeErro, avulsoSolto } from './detalhes.ts'
import EscolherAdmins from './EscolherAdmins.tsx'
import MenuDaLinha from './MenuDaLinha.tsx'

/** Menu ⋮ do jogo, só para admin e antes do início: editar, admins e cancelar. */
export default function MenuDoJogo({ jogo }: { jogo: Jogo }) {
  const [folha, setFolha] = useState<'admins' | 'cancelar' | null>(null)
  const fechar = () => setFolha(null)

  return (
    <>
      <MenuDaLinha
        nome={jogo.dados.nome}
        acoes={[
          { rotulo: 'Editar jogo', para: `/jogos/${jogo.id}/editar` },
          avulsoSolto(jogo)
            ? { rotulo: 'Selecionar admins', executar: () => setFolha('admins') }
            : { rotulo: 'Admins do mensal', para: `/mensais/${jogo.mensalId}/mensalistas` },
          { rotulo: 'Cancelar jogo', executar: () => setFolha('cancelar') },
        ]}
      />
      {folha === 'admins' && <AdminsDoAvulso jogo={jogo} aoFechar={fechar} />}
      {folha === 'cancelar' && <CancelarJogo jogoId={jogo.id} aoFechar={fechar} />}
    </>
  )
}

function AdminsDoAvulso({ jogo, aoFechar }: { jogo: Jogo; aoFechar: () => void }) {
  const salvar = useAdminsDoJogo(jogo.id)
  // Quem não tem conta não pode ser admin.
  const comConta = jogo.jogadores.filter((jogador) => !jogador.semConta)
  const candidatos = comConta.map((jogador) => ({
    id: jogador.id,
    nome: jogador.nome,
    posicao: jogador.posicao,
    organizador: jogador.origem === 'organizador',
    administrador: jogador.administrador,
  }))
  return (
    <Folha titulo="Selecionar admins" aoFechar={aoFechar}>
      <EscolherAdmins candidatos={candidatos} salvar={salvar} ajuda="Valem para este avulso." aoFechar={aoFechar} />
    </Folha>
  )
}

function CancelarJogo({ jogoId, aoFechar }: { jogoId: string; aoFechar: () => void }) {
  const cancelar = useCancelarJogo(jogoId)
  const notificar = useNotificar()
  return (
    <FolhaDeConfirmacao
      titulo="Cancelar jogo"
      botao="Cancelar o jogo"
      perigo
      executar={() => cancelar.mutateAsync(undefined)}
      mensagemDoErro={(erro) => avisoDeErro('', erro).mensagem}
      aoConcluir={() => {
        aoFechar()
        notificar({ tipo: 'sucesso', titulo: 'Jogo cancelado', mensagem: 'Os jogadores já veem o jogo como cancelado.' })
      }}
      aoFechar={aoFechar}
    >
      <p>O jogo sai das próximas peladas de todos.</p>
      <p>
        <strong>Não dá para desfazer.</strong>
      </p>
    </FolhaDeConfirmacao>
  )
}

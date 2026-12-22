import { useNotificar } from '../componentes/notificacoes.ts'
import { useAdminsDoMensal, useRemoverDoMensal, type MembroDoMensal } from './api.ts'
import { avisoDeErro } from './detalhes.ts'
import type { AcaoDoMenu } from './MenuDaLinha.tsx'

/** O que o admin faz com cada mensalista (o organizador fica de fora): remover do mensal e, no menu ⋮, tornar ou tirar admin. */
export function useGestaoDoMensal(mensalId: string, membros: MembroDoMensal[]) {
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

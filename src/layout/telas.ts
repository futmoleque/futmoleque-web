import { matchPath } from 'react-router'

type Tela = {
  rota: string
  /** Título na barra do celular. */
  titulo: string
  /** Para onde o Voltar leva quando não há tela anterior no app (link aberto direto). */
  pai: string
  /** Passo de formulário: o Voltar leva sempre ao passo anterior. */
  passoAnterior?: string
  /** Formulário ou convite: já usado, não é destino do Voltar de outra tela. */
  dePassagem?: true
  /** O X leva sempre à tela de cima, mesmo com outras no caminho (as três dos resultados saem para o jogo). */
  fechaNoPai?: true
  /** Tem o próprio X: no celular sai o topo do site e, em qualquer tamanho, a barra de baixo e o rodapé. */
  cheia?: true
  /** Tela de quem não entrou. */
  conta?: true
}

/** Todas as telas com Voltar. O início fica de fora: é a primeira tela. */
const TELAS: Tela[] = [
  { rota: '/entrar', titulo: 'Entrar', pai: '/', conta: true },
  { rota: '/cadastro', titulo: 'Criar conta', pai: '/', conta: true },
  { rota: '/recuperar-senha', titulo: 'Recuperar senha', pai: '/entrar', conta: true },
  { rota: '/redefinir-senha', titulo: 'Nova senha', pai: '/entrar', conta: true, dePassagem: true },
  { rota: '/confirmar-email', titulo: 'Confirmar e-mail', pai: '/entrar', conta: true, dePassagem: true },
  { rota: '/perfil', titulo: 'Perfil', pai: '/' },
  { rota: '/cartinha', titulo: 'Minha cartinha', pai: '/' },
  { rota: '/jogos', titulo: 'Próximas peladas', pai: '/' },
  { rota: '/mensais/novo', titulo: 'Novo mensal', pai: '/', dePassagem: true },
  { rota: '/mensais/:id', titulo: 'Mensal', pai: '/', cheia: true },
  { rota: '/mensais/:id/mensalistas', titulo: 'Mensalistas', pai: '/mensais/:id', cheia: true },
  { rota: '/mensais/:id/convidar', titulo: 'Convidar mensalistas', pai: '/mensais/:id/mensalistas', cheia: true, dePassagem: true },
  { rota: '/mensais/:id/editar', titulo: 'Editar mensal', pai: '/mensais/:id', dePassagem: true },
  { rota: '/mensais/:id/detalhes', titulo: 'Detalhes do mensal', pai: '/mensais/:id', passoAnterior: '/mensais/:id/editar', dePassagem: true },
  { rota: '/mensais/:id/convite', titulo: 'Convite do mensal', pai: '/mensais/:id', passoAnterior: '/mensais/:id/detalhes', dePassagem: true },
  { rota: '/mensais/:id/ranking', titulo: 'Ranking do ano', pai: '/mensais/:id', cheia: true },
  { rota: '/avulsos/novo', titulo: 'Novo avulso', pai: '/', dePassagem: true },
  { rota: '/jogos/:id', titulo: 'Jogo', pai: '/jogos', cheia: true },
  { rota: '/jogos/:id/convidar', titulo: 'Convidar jogadores', pai: '/jogos/:id', cheia: true, dePassagem: true },
  { rota: '/jogos/:id/times', titulo: 'Separar times', pai: '/jogos/:id', cheia: true, dePassagem: true },
  { rota: '/jogos/:id/avaliar', titulo: 'Avaliação', pai: '/jogos/:id', cheia: true, dePassagem: true },
  { rota: '/jogos/:id/resultados', titulo: 'Resultados', pai: '/jogos/:id', cheia: true, dePassagem: true, fechaNoPai: true },
  { rota: '/jogos/:id/resultados/destaques', titulo: 'Destaques', pai: '/jogos/:id', cheia: true, dePassagem: true, fechaNoPai: true },
  { rota: '/jogos/:id/resultados/ranking', titulo: 'Resultado completo', pai: '/jogos/:id', cheia: true, dePassagem: true, fechaNoPai: true },
  { rota: '/jogos/:id/editar', titulo: 'Editar jogo', pai: '/jogos/:id', dePassagem: true },
  { rota: '/jogos/:id/detalhes', titulo: 'Detalhes do jogo', pai: '/jogos/:id', passoAnterior: '/jogos/:id/editar', dePassagem: true },
  { rota: '/jogos/:id/convite', titulo: 'Convite do jogo', pai: '/jogos/:id', passoAnterior: '/jogos/:id/detalhes', dePassagem: true },
  { rota: '/convite/:codigo', titulo: 'Convite', pai: '/', dePassagem: true },
  { rota: '/cadastro/dados', titulo: 'Seus dados', pai: '/perfil', dePassagem: true },
  { rota: '/cadastro/pe', titulo: 'Pé dominante', pai: '/perfil', passoAnterior: '/cadastro/dados', dePassagem: true },
  { rota: '/cadastro/posicoes', titulo: 'Posições', pai: '/perfil', passoAnterior: '/cadastro/pe', dePassagem: true },
  { rota: '/cadastro/atributos', titulo: 'Atributos', pai: '/perfil', passoAnterior: '/cadastro/posicoes', dePassagem: true },
]

const OUTRA: Tela = { rota: '', titulo: 'FutMoleque', pai: '/' }

function acharTela(caminho: string) {
  const tela = TELAS.find(({ rota }) => matchPath(rota, caminho)) ?? OUTRA
  return { tela, id: matchPath(tela.rota, caminho)?.params.id ?? '' }
}

export const ehTelaCheia = (caminho: string) => Boolean(acharTela(caminho).tela.cheia)

export const tituloDaTela = (caminho: string) => acharTela(caminho).tela.titulo

/** Para onde voltar: passos para trás no histórico ou um caminho do app. */
export type Volta = { passos: number } | { caminho: string }

/**
 * A tela anterior de verdade: pula a própria tela e os formulários já usados (salvar e voltar não reabre a edição).
 * Telas de conta só voltam para telas de conta ou para o início, e as do app nunca voltam para o login.
 * Sem tela anterior, vai para a tela de cima (o jogo de um link leva às próximas peladas).
 */
export function voltaDe(caminho: string, anteriores: string[]): Volta {
  const { tela, id } = acharTela(caminho)
  if (tela.passoAnterior) return { caminho: tela.passoAnterior.replace(':id', id) }

  const pai = tela.pai.replace(':id', id)
  const indice = anteriores.findLastIndex((anterior) => {
    if (tela.fechaNoPai) return anterior === pai
    if (anterior === caminho) return false
    if (anterior === '/') return true
    const outra = acharTela(anterior).tela
    return !outra.dePassagem && Boolean(outra.conta) === Boolean(tela.conta)
  })
  return indice === -1 ? { caminho: pai } : { passos: indice - anteriores.length }
}

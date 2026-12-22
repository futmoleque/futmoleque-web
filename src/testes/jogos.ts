// Dados de exemplo dos jogos para os testes (no formato do contrato docs/contrato-jogos.md do futmoleque-api).
import { screen } from '@testing-library/react'
import { vi } from 'vitest'

const amanha = new Date(Date.now() + 86_400_000).toISOString()

export const perfilCompleto = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'ana@exemplo.com',
  cadastroCompleto: true,
  dados: { nome: 'Ana Souza', apelido: 'Ana', dataNascimento: '1995-05-20', celular: '11987654321', uf: 'SP', cidadeId: 3550308, cidade: 'São Paulo', nomeNaCarta: 'apelido' },
  peDominante: 'direito',
  posicoes: { principal: 'MEI', secundaria: null },
  atributos: { velocidade: 2, chute: 2, passe: 2, drible: 2, defesa: 1, fisico: 1, folego: 0 },
  cartinha: { categoria: 'bronze', partidas: 0, fotoAtualizadaEm: null },
}

/** Sessão salva, como depois do login. */
export const logar = () => localStorage.setItem('futmoleque.sessao', JSON.stringify({ token: 'jwt-de-teste', expiraEm: amanha }))

export const dadosDoJogo = {
  nome: 'Pelada de Domingo',
  local: 'Final 614',
  data: '2026-12-20',
  horarioInicio: '09:00',
  duracaoMinutos: 120,
  jogadoresPorLado: 6,
  piso: 'society',
  vagas: 14,
  precoAvulso: 25,
  intensidade: 'moderado',
}

/** Jogador de um jogo; confirmado, a não ser que se diga outra coisa. */
export const jogador = (id: string, nome: string, mudancas: object = {}) => ({
  id,
  nome,
  nomeCompleto: `${nome} Silva`,
  posicao: 'MEI',
  fotoAtualizadaEm: null,
  origem: 'mensalista',
  resposta: 'vou',
  posicaoNaEspera: null,
  administrador: false,
  semConta: false,
  time: null,
  ...mudancas,
})

const semAvaliacao = { fase: 'aguardando', votacaoAbreEm: null, terminaEm: null, publicadaEm: null }

export const jogoDoMensal = {
  id: 'aaaaaaaa-0000-0000-0000-000000000001',
  mensalId: 'bbbbbbbb-0000-0000-0000-000000000001',
  nomeDoMensal: 'Pelada de Domingo',
  tipo: 'mensal',
  nome: 'Pelada de Domingo',
  local: 'Final 614',
  inicio: '2026-12-20T09:00:00-03:00',
  fim: '2026-12-20T11:00:00-03:00',
  situacao: 'agendado',
  vagas: 14,
  confirmados: 14,
  minhaPresenca: { resposta: 'vou', posicaoNaEspera: null },
  avaliacao: semAvaliacao,
  jaAvaliei: false,
  souAdministrador: false,
  souParticipante: false,
}

/** O jogo completo (GET /jogos/{id}) da véspera: Ana organiza e Bruno joga; eu ainda não respondi. */
export const jogoCompleto = {
  id: jogoDoMensal.id,
  mensalId: jogoDoMensal.mensalId,
  nomeDoMensal: 'Pelada de Domingo',
  tipo: 'mensal',
  dados: dadosDoJogo,
  inicio: jogoDoMensal.inicio,
  fim: jogoDoMensal.fim,
  situacao: 'agendado',
  souOrganizador: false,
  souAdministrador: false,
  encerradoEm: null,
  avaliacao: semAvaliacao,
  codigoConvite: null,
  minhaPresenca: { resposta: 'pendente', posicaoNaEspera: null },
  organizador: { id: 'u1', nome: 'Ana', avaliacoes: 0 },
  precoMensal: null,
  jogadores: [jogador('u1', 'Ana', { origem: 'organizador', administrador: true }), jogador('u2', 'Bruno', { posicao: 'GOL' })],
}

export const avulso = {
  ...jogoDoMensal,
  id: 'aaaaaaaa-0000-0000-0000-000000000002',
  mensalId: null,
  nomeDoMensal: null,
  tipo: 'avulso',
  nome: 'Racha de Sábado',
  local: 'Arena Norte',
  inicio: '2026-12-26T19:30:00-03:00',
  fim: '2026-12-26T21:00:00-03:00',
  confirmados: 3,
  vagas: 10,
  minhaPresenca: { resposta: 'vou', posicaoNaEspera: 2 },
}

export const mensalResumo = {
  id: 'bbbbbbbb-0000-0000-0000-000000000001',
  nome: 'Pelada de Domingo',
  local: 'Final 614',
  horarios: [{ id: 'dddddddd-0000-0000-0000-000000000001', diaDaSemana: 'domingo', horarioInicio: '09:00' }],
  duracaoMinutos: 120,
  meuPapel: 'organizador',
  mensalistas: 12,
  proximoJogo: jogoDoMensal,
}

/** Os quatro totais na tela, já com o nome ("Gols7"). */
export const numerosDe = (rotulo: string) => [...screen.getByLabelText(rotulo).children].map((box) => box.textContent)

/**
 * Hora fixa para os testes que dependem do relógio do jogo: por padrão 19/12/2026 12:00 (Brasília),
 * véspera dos jogos de exemplo. Só a data é falsa; os timers seguem reais (o apoio volta tudo no afterEach).
 */
export function congelarRelogio(iso = '2026-12-19T12:00:00-03:00') {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(iso))
}

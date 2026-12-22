// Dados de exemplo dos jogos para os testes (no formato do contrato docs/contrato-jogos.md do futmoleque-api).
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
  dataInicio: '2026-12-20',
  horarios: [{ id: 'dddddddd-0000-0000-0000-000000000001', diaDaSemana: 'domingo', horarioInicio: '09:00' }],
  duracaoMinutos: 120,
  meuPapel: 'organizador',
  mensalistas: 12,
  proximoJogo: jogoDoMensal,
}

/**
 * Hora fixa para os testes que dependem do relógio do jogo: por padrão 19/12/2026 12:00 (Brasília),
 * véspera dos jogos de exemplo. Só a data é falsa; os timers seguem reais (o apoio volta tudo no afterEach).
 */
export function congelarRelogio(iso = '2026-12-19T12:00:00-03:00') {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(iso))
}

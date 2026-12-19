import Cartinha from '../cartinha/Cartinha.tsx'
import type { Categoria } from '../cartinha/notas.ts'
import { divulgacaoDoJogo } from '../jogos/divulgacao.ts'
import PreviaDaDivulgacao from '../jogos/PreviaDaDivulgacao.tsx'

const CORES = [
  ['fundo-escuro', 'Página'],
  ['superficie-escura', 'Superfície'],
  ['azul', 'Ação'],
  ['azul-claro', 'Link e radar'],
  ['dourado', 'Destaque'],
  ['bronze', 'Bronze'],
  ['prata', 'Prata'],
  ['ouro', 'Ouro'],
] as const

const EXEMPLO = {
  nomeNaCarta: 'Craque',
  posicao: 'MEI',
  atributos: { velocidade: 3, chute: 2, passe: 3, drible: 2, defesa: 2, fisico: 1, folego: 2 },
}

const CARTINHAS: [Categoria, string][] = [
  ['bronze', 'Bronze · até 19 partidas'],
  ['prata', 'Prata · de 20 a 69 partidas'],
  ['ouro', 'Ouro · 70 partidas ou mais'],
  ['melhor', 'Melhor da partida · com raios'],
]

/** Imagens de divulgação de exemplo: mensal com as 4 pílulas e avulso de nome longo, sem preço. */
const DIVULGACOES = [
  divulgacaoDoJogo({
    tipo: 'mensal',
    nomeDoMensal: 'Pelada de Sábado',
    inicio: '2026-12-26T08:30:00-03:00',
    fim: '2026-12-26T10:30:00-03:00',
    dados: { nome: 'Pelada de Sábado', local: 'Arena Final 614', jogadoresPorLado: 6, piso: 'society', vagas: 14, precoAvulso: 25 },
  }),
  divulgacaoDoJogo({
    tipo: 'avulso',
    nomeDoMensal: null,
    inicio: '2026-12-30T19:30:00-03:00',
    fim: '2026-12-30T21:00:00-03:00',
    dados: { nome: 'Racha de fim de ano da turma do escritório', local: 'Quadra do Clube Atlético Vila Nova', jogadoresPorLado: 5, piso: 'salao', vagas: 10, precoAvulso: null },
  }),
]

/** Guia de estilo (/guia-de-estilo): cores, texto em branco, preto e dourado, cartões escuros, as 4 cartinhas e a imagem de divulgação. */
export default function GuiaDeEstilo() {
  return (
    <div className="conteudo pagina guia">
      <header className="cartao__cabeca">
        <span className="eyebrow">FutMoleque</span>
        <h1>Guia de estilo</h1>
        <p>
          Tudo escuro, sem cartão branco. Texto em <b>branco</b>, <span className="guia__preto">preto</span> (só sobre metal e dourado) e{' '}
          <em className="guia__dourado">dourado</em> para destacar.
        </p>
      </header>
      <ul className="guia__cores">
        {CORES.map(([variavel, uso]) => (
          <li key={variavel}>
            <span style={{ background: `var(--${variavel})` }} />
            <b>{uso}</b>
            <code>--{variavel}</code>
          </li>
        ))}
      </ul>
      <ul className="guia__cartinhas">
        {CARTINHAS.map(([categoria, legenda]) => (
          <li key={categoria}>
            <Cartinha categoria={categoria} {...EXEMPLO} rodape={legenda} />
            <span>{legenda}</span>
          </li>
        ))}
      </ul>
      <section className="cartao__cabeca" aria-labelledby="titulo-divulgacao">
        <span className="eyebrow">Compartilhar a pelada</span>
        <h2 id="titulo-divulgacao">Imagem de divulgação</h2>
        <p>PNG 1080x1920 (story), desenhado no navegador; aqui em 1/4 do tamanho.</p>
      </section>
      <div className="guia__divulgacao">
        {DIVULGACOES.map((divulgacao) => (
          <PreviaDaDivulgacao key={divulgacao.nome} divulgacao={divulgacao} />
        ))}
      </div>
    </div>
  )
}

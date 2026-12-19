import Cartinha from '../cartinha/Cartinha.tsx'
import type { Categoria } from '../cartinha/notas.ts'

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
  apelido: 'Craque',
  nome: 'Jogador Exemplo',
  posicao: 'MEI',
  atributos: { velocidade: 3, chute: 2, passe: 3, drible: 2, defesa: 2, fisico: 1, folego: 2 },
}

const CARTINHAS: [Categoria, string][] = [
  ['bronze', 'Bronze · até 19 partidas'],
  ['prata', 'Prata · de 20 a 69 partidas'],
  ['ouro', 'Ouro · 70 partidas ou mais'],
  ['melhor', 'Melhor da partida · com raios'],
]

/** Guia de estilo (/guia-de-estilo): cores, texto em branco, preto e dourado, cartões escuros e as 4 cartinhas. */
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
    </div>
  )
}

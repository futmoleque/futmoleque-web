import { useId, useRef, useState, type KeyboardEvent } from 'react'

export type Opcao = { valor: string; rotulo: string }

type Props = {
  id: string
  name: string
  opcoes: Opcao[]
  valor: string
  aoEscolher: (valor: string) => void
  placeholder?: string
  disabled?: boolean
  'aria-invalid'?: boolean
  'aria-describedby'?: string
}

/** Mostra no máximo isto na lista; o resto aparece ao digitar. */
const LIMITE = 100

/** "São Paulo" e "sao paulo" viram a mesma coisa na busca. */
const semAcento = (texto: string) =>
  texto.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim()

/** Rola só a lista (não a página) até a opção ficar visível. */
function mostrarNaLista(lista: HTMLUListElement | null, indice: number) {
  const item = lista?.children[indice] as HTMLElement | undefined
  if (!lista || !item) return
  if (item.offsetTop < lista.scrollTop) lista.scrollTop = item.offsetTop
  else if (item.offsetTop + item.offsetHeight > lista.scrollTop + lista.clientHeight)
    lista.scrollTop = item.offsetTop + item.offsetHeight - lista.clientHeight
}

/**
 * Select com busca (combobox ARIA, padrão "list autocomplete"): digita para filtrar, setas para andar,
 * Enter para escolher, Esc para fechar. Ao entrar no campo, o texto fica selecionado (digitar troca, não soma). O valor escolhido vai no form por um campo escondido com o name.
 */
export default function Combobox({ id, name, opcoes, valor, aoEscolher, placeholder, disabled, ...aria }: Props) {
  const idDaLista = `${useId()}-lista`
  const lista = useRef<HTMLUListElement>(null)
  const escolhida = opcoes.find((opcao) => opcao.valor === valor)
  const [texto, setTexto] = useState<string | null>(null)
  const [aberta, setAberta] = useState(false)
  const [ativa, setAtiva] = useState(0)

  const busca = semAcento(texto ?? '')
  const filtradas = busca ? opcoes.filter((opcao) => semAcento(opcao.rotulo).includes(busca)) : opcoes
  const visiveis = filtradas.slice(0, LIMITE)

  function abrir(indice = Math.max(0, visiveis.findIndex((opcao) => opcao.valor === valor))) {
    setAberta(true)
    setAtiva(indice)
    requestAnimationFrame(() => mostrarNaLista(lista.current, indice))
  }

  function escolher(opcao: Opcao) {
    aoEscolher(opcao.valor)
    setTexto(null)
    setAberta(false)
  }

  function mover(passo: number) {
    if (!aberta) return abrir()
    const proxima = Math.min(Math.max(ativa + passo, 0), visiveis.length - 1)
    setAtiva(proxima)
    mostrarNaLista(lista.current, proxima)
  }

  function teclar(evento: KeyboardEvent<HTMLInputElement>) {
    const acoes: Record<string, () => void> = {
      ArrowDown: () => mover(1),
      ArrowUp: () => mover(-1),
      Enter: () => aberta && visiveis[ativa] && escolher(visiveis[ativa]),
      Escape: () => (aberta ? setAberta(false) : setTexto(null)),
    }
    if (!acoes[evento.key]) return
    if (evento.key !== 'Escape' || aberta) evento.preventDefault()
    acoes[evento.key]()
  }

  return (
    <div className="combobox">
      <input
        id={id}
        role="combobox"
        aria-expanded={aberta}
        aria-controls={idDaLista}
        aria-autocomplete="list"
        aria-activedescendant={aberta && visiveis[ativa] ? `${idDaLista}-${ativa}` : undefined}
        autoComplete="off"
        value={texto ?? escolhida?.rotulo ?? ''}
        placeholder={placeholder}
        disabled={disabled}
        onChange={(evento) => {
          setTexto(evento.target.value)
          abrir(0)
        }}
        onFocus={(evento) => evento.currentTarget.select()}
        onClick={() => (aberta ? setAberta(false) : abrir())}
        onKeyDown={teclar}
        onBlur={() => {
          setAberta(false)
          setTexto(null)
        }}
        {...aria}
      />
      <input type="hidden" name={name} value={valor} />
      {aberta && (
        // Sem o preventDefault, um <label> em volta repassa o clique da opção ao campo e a lista reabre.
        <ul id={idDaLista} ref={lista} role="listbox" className="combobox__lista" aria-label={placeholder} onClick={(evento) => evento.preventDefault()}>
          {visiveis.length === 0 && <li className="combobox__vazio">Nada encontrado.</li>}
          {visiveis.map((opcao, indice) => (
            <li
              key={opcao.valor}
              id={`${idDaLista}-${indice}`}
              role="option"
              aria-selected={opcao.valor === valor}
              className={indice === ativa ? 'combobox__opcao combobox__opcao--ativa' : 'combobox__opcao'}
              onMouseDown={(evento) => evento.preventDefault()}
              onClick={() => escolher(opcao)}
              onMouseEnter={() => setAtiva(indice)}
            >
              {opcao.rotulo}
            </li>
          ))}
          {filtradas.length > LIMITE && <li className="combobox__vazio">Digite para ver as outras {filtradas.length - LIMITE}.</li>}
        </ul>
      )}
    </div>
  )
}

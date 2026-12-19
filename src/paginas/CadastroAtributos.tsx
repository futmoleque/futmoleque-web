import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import AcoesDoPasso from '../cadastro/AcoesDoPasso.tsx'
import { ATRIBUTOS, CADASTRO_CONCLUIDO, erroNoCadastro, limitarAtributo, PASSOS, SOMA_MAXIMA, type Atributos, type ChaveDoAtributo } from '../cadastro/passos.ts'
import TelaDoCadastro from '../cadastro/TelaDoCadastro.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { usePerfil, useSalvarAtributos } from '../sessao/sessao.ts'

type Valores = Record<ChaveDoAtributo, number>

const valoresIniciais = (salvos: Atributos | null | undefined) =>
  Object.fromEntries(ATRIBUTOS.map(({ chave }) => [chave, Number(salvos?.[chave] ?? 0)])) as Valores

/**
 * Passo 3 do cadastro (RN04, SCRUM-29): 6 atributos de 0 a 10, com soma de no máximo 10. A tela não deixa passar
 * de 10 (a API confere de novo). Concluir salva, avisa em verde e leva ao início; se der erro, fica e avisa em vermelho.
 */
export default function CadastroAtributos() {
  const salvos = usePerfil().data!.atributos
  const [valores, setValores] = useState(() => valoresIniciais(salvos))
  const salvar = useSalvarAtributos()
  const navegar = useNavigate()
  const notificar = useNotificar()
  const usados = Object.values(valores).reduce((soma, valor) => soma + valor, 0)

  function mudar(chave: ChaveDoAtributo, desejado: number) {
    setValores((atuais) => ({ ...atuais, [chave]: limitarAtributo(atuais, chave, desejado) }))
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    salvar.mutate(valores, {
      onSuccess: () => {
        notificar(CADASTRO_CONCLUIDO)
        navegar('/')
      },
      onError: (falha) => notificar(erroNoCadastro(falha)),
    })
  }

  return (
    <TelaDoCadastro passo={3}>
      <form className="cartao cartao--largo" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow="Passo 3 de 3" titulo="Seus atributos" />
        <p className="pontos" aria-live="polite">
          <b>{usados}</b> de {SOMA_MAXIMA} pontos usados
          <span className={usados === SOMA_MAXIMA ? 'selo selo--verde' : 'selo'}>sobram {SOMA_MAXIMA - usados}</span>
        </p>
        <div className="atributos">
          {ATRIBUTOS.map(({ chave, rotulo }) => (
            <div key={chave} className="atributo">
              <label className="campo__rotulo" htmlFor={chave}>
                {rotulo}
              </label>
              <output htmlFor={chave} className="atributo__valor">
                {valores[chave]}
              </output>
              <input
                id={chave}
                type="range"
                min={0}
                max={10}
                step={1}
                value={valores[chave]}
                aria-valuetext={`${valores[chave]} de 10`}
                onChange={(evento) => mudar(chave, Number(evento.target.value))}
              />
            </div>
          ))}
        </div>
        <AcoesDoPasso voltar={PASSOS[1]} enviando={salvar.isPending} botao="Concluir cadastro" />
      </form>
    </TelaDoCadastro>
  )
}

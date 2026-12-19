import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import AcoesDoPasso from '../cadastro/AcoesDoPasso.tsx'
import { erroNoCadastro, PASSOS, POSICOES, type Posicao } from '../cadastro/passos.ts'
import TelaDoCadastro from '../cadastro/TelaDoCadastro.tsx'
import { ErroDoCampo } from '../componentes/CampoDoForm.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { usePerfil, useSalvarPosicoes } from '../sessao/sessao.ts'

/** Passo 2 do cadastro (RN02): posição principal obrigatória e secundária opcional, diferente dela. A foto vem depois. */
export default function CadastroPosicoes() {
  const salvas = usePerfil().data!.posicoes
  const [principal, setPrincipal] = useState<Posicao | ''>(salvas?.principal ?? '')
  const [secundaria, setSecundaria] = useState<Posicao | ''>(salvas?.secundaria ?? '')
  const [erro, setErro] = useState<string>()
  const salvar = useSalvarPosicoes()
  const navegar = useNavigate()
  const notificar = useNotificar()

  function escolherPrincipal(posicao: Posicao | '') {
    setPrincipal(posicao)
    if (secundaria === posicao) setSecundaria('')
    setErro(undefined)
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!principal) return setErro('Escolha a posição principal.')
    salvar.mutate(
      { principal, secundaria: secundaria || null },
      { onSuccess: () => navegar(PASSOS[2]), onError: (falha) => notificar(erroNoCadastro(falha)) },
    )
  }

  return (
    <TelaDoCadastro passo={2}>
      <form className="cartao cartao--largo" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow="Passo 2 de 3" titulo="Suas posições" />
        <GrupoDePosicoes legenda="Posição principal" nome="principal" valor={principal} aoEscolher={escolherPrincipal} erro={erro} />
        <GrupoDePosicoes legenda="Posição secundária (opcional)" nome="secundaria" valor={secundaria} aoEscolher={setSecundaria} semEsta={principal} />
        <AcoesDoPasso voltar={PASSOS[0]} enviando={salvar.isPending} />
      </form>
    </TelaDoCadastro>
  )
}

type GrupoProps = {
  legenda: string
  nome: string
  valor: Posicao | ''
  aoEscolher: (posicao: Posicao | '') => void
  erro?: string
  /** Na secundária: tira a principal escolhida e oferece "Nenhuma". */
  semEsta?: Posicao | ''
}

function GrupoDePosicoes({ legenda, nome, valor, aoEscolher, erro, semEsta }: GrupoProps) {
  const opcoes = semEsta === undefined ? POSICOES : [...POSICOES.filter((posicao) => posicao.valor !== semEsta), { valor: '' as const, rotulo: 'Nenhuma' }]
  return (
    <fieldset className={erro ? 'campo opcoes campo--erro' : 'campo opcoes'} aria-describedby={erro ? `${nome}-erro` : undefined}>
      <legend className="campo__rotulo">{legenda}</legend>
      <div className="opcoes__lista">
        {opcoes.map((posicao) => (
          <label key={posicao.valor} className="opcao">
            <input type="radio" name={nome} value={posicao.valor} checked={valor === posicao.valor} onChange={() => aoEscolher(posicao.valor)} />
            <span>
              {posicao.rotulo}
              {posicao.valor && <small className="opcao__sigla">{posicao.valor}</small>}
            </span>
          </label>
        ))}
      </div>
      {erro && <ErroDoCampo id={`${nome}-erro`}>{erro}</ErroDoCampo>}
    </fieldset>
  )
}

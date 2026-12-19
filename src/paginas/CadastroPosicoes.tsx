import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import AcoesDoPasso from '../cadastro/AcoesDoPasso.tsx'
import Ilustrado from '../cadastro/Ilustrado.tsx'
import { ILUSTRACAO_DA_POSICAO } from '../cadastro/ilustracoes.ts'
import { erroNoCadastro, PASSOS, POSICOES, type Posicao } from '../cadastro/passos.ts'
import TelaDoCadastro from '../cadastro/TelaDoCadastro.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { usePerfilLogado, useSalvarPosicoes } from '../sessao/sessao.ts'

type Escolha = Posicao | null

/**
 * Passo 3 do cadastro (RN02): o primeiro cartão tocado é a posição principal (obrigatória) e o seguinte, a secundária
 * (opcional). "Redefinir" desfaz a última escolha. Avançar libera com a principal, salva e segue para os atributos.
 */
export default function CadastroPosicoes() {
  const salvas = usePerfilLogado().posicoes
  const [principal, setPrincipal] = useState<Escolha>(salvas?.principal ?? null)
  const [secundaria, setSecundaria] = useState<Escolha>(salvas?.secundaria ?? null)
  const salvar = useSalvarPosicoes()
  const navegar = useNavigate()
  const notificar = useNotificar()

  function escolher(posicao: Posicao) {
    if (!principal) setPrincipal(posicao)
    else if (posicao !== principal) setSecundaria(posicao)
  }

  function redefinir() {
    if (secundaria) setSecundaria(null)
    else setPrincipal(null)
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!principal) return
    salvar.mutate(
      { principal, secundaria },
      { onSuccess: () => navegar(PASSOS[3]), onError: (falha) => notificar(erroNoCadastro(falha)) },
    )
  }

  return (
    <TelaDoCadastro passo={3}>
      <form className="cartao cartao--largo" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow="Passo 3 de 4" titulo="Suas posições" />
        <div className="ilustrados ilustrados--posicoes" role="group" aria-label="Posições">
          {POSICOES.map(({ valor, rotulo }) => {
            const papel = valor === principal ? 'Principal' : valor === secundaria ? 'Secundária' : null
            return (
              <button
                key={valor}
                type="button"
                className={papel ? `ilustrado ilustrado--${papel === 'Principal' ? 'principal' : 'secundaria'}` : 'ilustrado'}
                aria-pressed={Boolean(papel)}
                onClick={() => escolher(valor)}
              >
                <Ilustrado imagem={ILUSTRACAO_DA_POSICAO[valor]} rotulo={rotulo} sigla={valor} />
                {papel && <span className="ilustrado__papel">{papel}</span>}
              </button>
            )
          })}
        </div>
        <div className="escolha" aria-live="polite">
          <p className="escolha__dica">{dica(principal, secundaria)}</p>
          {principal && (
            <button type="button" className="botao botao--secundario botao--pequeno" onClick={redefinir}>
              {secundaria ? 'Redefinir posição secundária' : 'Redefinir posição principal'}
            </button>
          )}
        </div>
        <AcoesDoPasso voltar={PASSOS[1]} enviando={salvar.isPending} bloqueado={!principal} />
      </form>
    </TelaDoCadastro>
  )
}

function dica(principal: Escolha, secundaria: Escolha) {
  if (!principal) return 'Toque na sua posição principal.'
  if (!secundaria) return 'Se quiser, toque numa posição secundária.'
  return 'Principal e secundária escolhidas.'
}

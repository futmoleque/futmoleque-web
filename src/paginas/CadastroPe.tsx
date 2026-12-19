import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import AcoesDoPasso from '../cadastro/AcoesDoPasso.tsx'
import Ilustrado from '../cadastro/Ilustrado.tsx'
import { ILUSTRACAO_DO_PE } from '../cadastro/ilustracoes.ts'
import { erroNoCadastro, PASSOS, PES, type PeDominante } from '../cadastro/passos.ts'
import TelaDoCadastro from '../cadastro/TelaDoCadastro.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { usePerfilLogado, useSalvarPe } from '../sessao/sessao.ts'

/** Passo 2 do cadastro: o pé dominante, num cartão ilustrado por opção. Avançar libera com um pé escolhido, salva e segue. */
export default function CadastroPe() {
  const [pe, setPe] = useState<PeDominante | null>(usePerfilLogado().peDominante ?? null)
  const salvar = useSalvarPe()
  const navegar = useNavigate()
  const notificar = useNotificar()

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    if (!pe) return
    salvar.mutate({ peDominante: pe }, { onSuccess: () => navegar(PASSOS[2]), onError: (falha) => notificar(erroNoCadastro(falha)) })
  }

  return (
    <TelaDoCadastro passo={2}>
      <form className="cartao cartao--largo" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow="Passo 2 de 4" titulo="Seu pé dominante" />
        <div className="ilustrados ilustrados--pes" role="group" aria-label="Pé dominante">
          {PES.map(({ valor, rotulo, detalhe }) => (
            <button
              key={valor}
              type="button"
              className={valor === pe ? 'ilustrado ilustrado--pe ilustrado--principal' : 'ilustrado ilustrado--pe'}
              aria-pressed={valor === pe}
              onClick={() => setPe(valor)}
            >
              <Ilustrado imagem={ILUSTRACAO_DO_PE[valor]} rotulo={rotulo} sigla={detalhe} />
              {valor === pe && <span className="ilustrado__papel">Escolhido</span>}
            </button>
          ))}
        </div>
        <p className="escolha__dica" aria-live="polite">
          {pe ? `${PES.find((opcao) => opcao.valor === pe)!.rotulo}: é com ${PES.find((opcao) => opcao.valor === pe)!.detalhe} que você chuta.` : 'Toque na perna com que você chuta.'}
        </p>
        <AcoesDoPasso voltar={PASSOS[0]} enviando={salvar.isPending} bloqueado={!pe} />
      </form>
    </TelaDoCadastro>
  )
}

import { useState } from 'react'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { copiar } from './compartilhar.ts'
import { avisoDeErro } from './detalhes.ts'

type Props = {
  codigo: string
  nomeDaPelada: string
  /** Troca o código: o link anterior deixa de valer. */
  gerarNovo: () => Promise<unknown>
  gerando: boolean
}

/** WhatsApp e Link em botões redondos e o código, que o admin pode trocar. */
export default function ConvidarPeloLink({ codigo, nomeDaPelada, gerarNovo, gerando }: Props) {
  const [copiado, setCopiado] = useState(false)
  const notificar = useNotificar()
  const link = `${window.location.origin}/convite/${codigo}`
  const mensagem = `Bora jogar? Entre em ${nomeDaPelada} pelo FutMoleque: ${link}`

  async function copiarLink() {
    if (await copiar(link)) setCopiado(true)
    else window.prompt('Copie o link do convite:', link)
  }

  const gerar = () =>
    gerarNovo().then(
      () => {
        setCopiado(false)
        notificar({ tipo: 'sucesso', titulo: 'Código novo gerado', mensagem: 'O link anterior deixou de valer.' })
      },
      (erro: Error) => notificar(avisoDeErro('Não deu para gerar o código', erro)),
    )

  return (
    <section className="convidar-pelo-link" aria-label="Link de convite">
      <a className="convidar-pelo-link__botao" href={`https://wa.me/?text=${encodeURIComponent(mensagem)}`} target="_blank" rel="noreferrer">
        <span>
          <Icone nome="conversa" />
        </span>
        WhatsApp
      </a>
      <button type="button" className="convidar-pelo-link__botao" onClick={copiarLink}>
        <span>
          <Icone nome={copiado ? 'visto' : 'link'} />
        </span>
        {copiado ? 'Copiado!' : 'Link'}
      </button>
      <p className="convidar-pelo-link__codigo">
        <small>Código</small>
        <strong>{codigo}</strong>
        <button type="button" className="link-da-tela" disabled={gerando} title="O link anterior deixa de valer" onClick={gerar}>
          {gerando ? 'Gerando...' : 'Gerar novo'}
        </button>
      </p>
    </section>
  )
}

import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import AcoesDoPasso from '../cadastro/AcoesDoPasso.tsx'
import Ilustrado from '../cadastro/Ilustrado.tsx'
import { ILUSTRACAO_DO_ATRIBUTO } from '../cadastro/ilustracoes.ts'
import RadarDeAtributos from '../cadastro/RadarDeAtributos.tsx'
import {
  ATRIBUTOS,
  CADASTRO_ATUALIZADO,
  CADASTRO_CONCLUIDO,
  erroNoCadastro,
  limitarAtributo,
  PASSOS,
  SOMA_MAXIMA,
  VALOR_MAXIMO,
  type Atributos,
  type ChaveDoAtributo,
} from '../cadastro/passos.ts'
import TelaDoCadastro from '../cadastro/TelaDoCadastro.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { usePerfil, useSalvarAtributos } from '../sessao/sessao.ts'

type Valores = Record<ChaveDoAtributo, number>

const valoresIniciais = (salvos: Atributos | null | undefined) =>
  Object.fromEntries(ATRIBUTOS.map(({ chave }) => [chave, Math.min(VALOR_MAXIMO, Number(salvos?.[chave] ?? 0))])) as Valores

/**
 * Passo 3 do cadastro (RN04, SCRUM-29): 7 atributos de 0 a 5, com soma de no máximo 15. A tela não deixa passar
 * (a API confere de novo). Concluir salva, avisa em verde e leva ao início; se der erro, fica e avisa em vermelho.
 * Editando um cadastro já completo ("Editar cadastro" no perfil), Salvar volta ao perfil.
 */
export default function CadastroAtributos() {
  const perfil = usePerfil().data!
  const [editando] = useState(perfil.cadastroCompleto)
  const [valores, setValores] = useState(() => valoresIniciais(perfil.atributos))
  const salvar = useSalvarAtributos()
  const navegar = useNavigate()
  const notificar = useNotificar()
  const usados = Object.values(valores).reduce((soma, valor) => soma + valor, 0)

  function mudar(chave: ChaveDoAtributo, passo: 1 | -1) {
    setValores((atuais) => ({ ...atuais, [chave]: limitarAtributo(atuais, chave, atuais[chave] + passo) }))
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    salvar.mutate(valores, {
      onSuccess: () => {
        notificar(editando ? CADASTRO_ATUALIZADO : CADASTRO_CONCLUIDO)
        navegar(editando ? '/perfil' : '/')
      },
      onError: (falha) => notificar(erroNoCadastro(falha)),
    })
  }

  return (
    <TelaDoCadastro passo={3}>
      <form className="cartao cartao--largo" onSubmit={enviar} noValidate>
        <div className="cabeca-com-radar">
          <div className="cabeca-com-radar__texto">
            <CabecaDoCartao eyebrow="Passo 3 de 3" titulo="Seus atributos" />
            <p className="pontos" aria-live="polite">
              <b>{usados}</b> de {SOMA_MAXIMA} pontos usados
              <span className={usados === SOMA_MAXIMA ? 'selo selo--verde' : 'selo'}>sobram {SOMA_MAXIMA - usados}</span>
            </p>
          </div>
          <RadarDeAtributos valores={valores} />
        </div>
        <div className="ilustrados ilustrados--atributos">
          {ATRIBUTOS.map(({ chave, rotulo, sigla }) => (
            <div key={chave} className="ilustrado ilustrado--atributo" role="group" aria-label={rotulo}>
              <Ilustrado imagem={ILUSTRACAO_DO_ATRIBUTO[chave]} rotulo={rotulo} sigla={sigla} />
              <Pontos
                rotulo={rotulo}
                valor={valores[chave]}
                podeTirar={valores[chave] > 0}
                podeDar={limitarAtributo(valores, chave, valores[chave] + 1) > valores[chave]}
                aoMudar={(passo) => mudar(chave, passo)}
              />
            </div>
          ))}
        </div>
        <AcoesDoPasso voltar={PASSOS[1]} enviando={salvar.isPending} botao={editando ? 'Salvar' : 'Concluir cadastro'} />
      </form>
    </TelaDoCadastro>
  )
}

type PontosProps = { rotulo: string; valor: number; podeTirar: boolean; podeDar: boolean; aoMudar: (passo: 1 | -1) => void }

/** Pontos de um atributo embaixo da imagem: tirar, a régua de 5 bolinhas com o valor logo depois e dar. */
function Pontos({ rotulo, valor, podeTirar, podeDar, aoMudar }: PontosProps) {
  return (
    <span className="pontos-do-atributo">
      <button type="button" className="pontos-do-atributo__botao" aria-label={`Tirar ponto de ${rotulo}`} disabled={!podeTirar} onClick={() => aoMudar(-1)}>
        −
      </button>
      <span className="pontos-do-atributo__regua">
        <span className="pontos-do-atributo__bolinhas" aria-hidden="true">
          {Array.from({ length: VALOR_MAXIMO }, (_, indice) => (
            <span key={indice} className={indice < valor ? 'bolinha bolinha--cheia' : 'bolinha'} />
          ))}
        </span>
        <output className="pontos-do-atributo__valor" aria-label={`${rotulo}: ${valor} de ${VALOR_MAXIMO}`}>
          {valor}
        </output>
      </span>
      <button type="button" className="pontos-do-atributo__botao" aria-label={`Dar ponto a ${rotulo}`} disabled={!podeDar} onClick={() => aoMudar(1)}>
        +
      </button>
    </span>
  )
}

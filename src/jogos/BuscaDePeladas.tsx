import { useRef, useState } from 'react'
import { Link } from 'react-router'
import Icone from '../componentes/Icone.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useComAtraso } from '../componentes/useComAtraso.ts'
import { useFecharAoClicarFora } from '../componentes/useFecharAoClicarFora.ts'
import { BUSCA_MINIMA, useBuscarPeladas, usePedirParaEntrar, type PeladaEncontrada } from './api.ts'
import { avisoDeErro, destinoDoConvite } from './detalhes.ts'
import { dataEHora } from './formato.ts'
import { resumoDosHorarios } from './horarios.ts'

/**
 * Busca de peladas (mensais e avulsos) pelo nome ou pelo código do convite, na home e em Próximas peladas.
 * Os resultados abrem embaixo do campo; Esc ou um clique fora fecha. Pedir para entrar avisa só os admins da pelada.
 */
export default function BuscaDePeladas() {
  const [termo, setTermo] = useState('')
  const [aberta, setAberta] = useState(false)
  const caixa = useRef<HTMLDivElement>(null)
  const fechar = () => setAberta(false)
  useFecharAoClicarFora(aberta, caixa, fechar)

  return (
    <div
      className="busca-de-peladas"
      role="search"
      aria-label="Buscar peladas"
      ref={caixa}
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') fechar()
      }}
    >
      <label className="campo busca-de-peladas__campo">
        <span className="visualmente-oculto">Buscar pelada por nome ou código do convite</span>
        <Icone nome="busca" />
        <input
          type="search"
          value={termo}
          placeholder="Buscar pelada por nome ou código"
          autoComplete="off"
          onFocus={() => setAberta(true)}
          onChange={(evento) => {
            setTermo(evento.target.value)
            setAberta(true)
          }}
        />
      </label>
      {aberta && termo.trim() && (
        <div className="busca-de-peladas__painel">
          <Resultados termo={termo} />
        </div>
      )}
    </div>
  )
}

function Resultados({ termo }: { termo: string }) {
  const busca = useBuscarPeladas(useComAtraso(termo, 300))
  const pedir = usePedirParaEntrar()
  const notificar = useNotificar()

  const pedirParaEntrar = (pelada: PeladaEncontrada) =>
    pedir.mutate(
      { tipo: pelada.tipo, peladaId: pelada.id },
      {
        onSuccess: () => notificar({ tipo: 'sucesso', titulo: 'Solicitação enviada', mensagem: `Os admins de ${pelada.nome} vão responder.` }),
        onError: (erro) => notificar(avisoDeErro('Não deu para pedir', erro)),
      },
    )

  if (termo.trim().length < BUSCA_MINIMA) return <p className="busca-de-peladas__ajuda">Digite 3 letras ou mais do nome, ou o código do convite.</p>
  if (busca.isError) return <p className="busca-de-peladas__ajuda">Não deu para buscar agora. Tente de novo.</p>
  if (!busca.data) return <p className="busca-de-peladas__ajuda">Buscando...</p>
  if (!busca.data.length) return <p className="busca-de-peladas__ajuda">Nenhuma pelada com esse nome ou código.</p>
  return (
    <ul className="busca-de-peladas__itens" aria-label="Peladas encontradas">
      {busca.data.map((pelada) => (
        <ItemDaBusca key={pelada.id} pelada={pelada} ocupado={pedir.isPending} aoPedir={() => pedirParaEntrar(pelada)} />
      ))}
    </ul>
  )
}

const quandoDaPelada = ({ horarios, inicio }: PeladaEncontrada) => (horarios ? resumoDosHorarios(horarios) : inicio && dataEHora(inicio))

function ItemDaBusca({ pelada, ocupado, aoPedir }: { pelada: PeladaEncontrada; ocupado: boolean; aoPedir: () => void }) {
  const mensal = pelada.tipo === 'mensal'
  return (
    <li className="pelada-encontrada">
      <div className="pelada-encontrada__dados">
        <p className="pelada-encontrada__nome">
          <span className={`selo selo--${mensal ? 'azul' : 'dourado'}`}>{mensal ? 'Mensal' : 'Avulso'}</span>
          <strong>{pelada.nome}</strong>
        </p>
        <span className="pelada-encontrada__quando">
          <Icone nome="relogio" className="icone icone--mini" />
          {quandoDaPelada(pelada)}
        </span>
        <span>
          <Icone nome="local" className="icone icone--mini" />
          {pelada.local}
        </span>
        <span>
          <Icone nome="coroa" className="icone icone--mini" />
          {pelada.organizador}
        </span>
      </div>
      <AcaoDaPelada pelada={pelada} ocupado={ocupado} aoPedir={aoPedir} />
    </li>
  )
}

/** Já participo: Abrir. Já pedi: só o aviso. Senão, Pedir para entrar. */
function AcaoDaPelada({ pelada, ocupado, aoPedir }: { pelada: PeladaEncontrada; ocupado: boolean; aoPedir: () => void }) {
  if (pelada.participo)
    return (
      <Link to={destinoDoConvite(pelada.tipo, pelada.id)} className="botao botao--contorno botao--pequeno" aria-label={`Abrir ${pelada.nome}`}>
        Abrir
      </Link>
    )
  if (pelada.jaPedi)
    return (
      <span className="pelada-encontrada__enviada">
        <Icone nome="confirmado" className="icone icone--mini" />
        Solicitação enviada
      </span>
    )
  return (
    <button type="button" className="botao botao--dourado botao--pequeno" aria-label={`Pedir para entrar em ${pelada.nome}`} disabled={ocupado} onClick={aoPedir}>
      Pedir para entrar
    </button>
  )
}

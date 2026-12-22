import type { ReactNode } from 'react'
import CampoDoForm from '../componentes/CampoDoForm.tsx'
import Combobox, { type Opcao } from '../componentes/Combobox.tsx'
import EntradaDeData from '../componentes/EntradaDeData.tsx'
import { FORMATOS, HORAS, hoje, MINUTOS, OPCOES_DE_DURACAO, PISOS, type CamposDoJogo, type ErrosDoJogo } from './campos.ts'

export type PropsDosCampos = {
  campos: CamposDoJogo
  erros: ErrosDoJogo
  mudar: (parcial: Partial<CamposDoJogo>) => void
}

type Props = PropsDosCampos & {
  /** Texto de ajuda do dia. */
  dicaDoDia?: string
  /** Aviso no próprio campo do dia (ex.: conflito com o horário do mensal). */
  avisoDoDia?: string
  /** Campo a mais no começo (ex.: "Do mensal" no avulso); a grade passa a 4 colunas para caber sem rolar. */
  antes?: ReactNode
  /** No lugar do dia e do horário (no mensal: "Jogos por semana"). */
  quando?: ReactNode
  /** Campos largos antes do tipo de jogo (no mensal: os dias e os horários). */
  depois?: ReactNode
  /** Rótulo e dica das vagas (no mensal: "Vagas por jogo"). */
  textosDasVagas?: { rotulo: string; dica: string }
}

const VAGAS_DO_JOGO = { rotulo: 'Nº de vagas', dica: 'Sugestão: 2 x jogadores por lado + 2.' }

/** Passo 1 (Informações gerais): nome, local, dia, horário, duração, vagas e o tipo de jogo (formato e piso). */
export default function CamposGerais({ campos, erros, mudar, dicaDoDia, avisoDoDia, antes, quando, depois, textosDasVagas = VAGAS_DO_JOGO }: Props) {
  const grade = antes ? ' campos-do-jogo--4' : quando ? ' campos-do-jogo--mensal' : ''
  return (
    <div className={`campos-do-jogo${grade}`}>
      {antes}
      <CampoDoForm rotulo="Nome do jogo" nome="nome" erro={erros.nome}>
        {(atributos) => <input {...atributos} value={campos.nome} maxLength={60} placeholder="Ex.: Pelada de Domingo" onChange={(e) => mudar({ nome: e.target.value })} />}
      </CampoDoForm>
      <CampoDoForm rotulo="Local" nome="local" erro={erros.local} dica="O nome da quadra.">
        {(atributos) => <input {...atributos} value={campos.local} maxLength={80} placeholder="Ex.: Final 614" onChange={(e) => mudar({ local: e.target.value })} />}
      </CampoDoForm>
      {quando ?? (
        <>
          <CampoDoForm rotulo="Dia" nome="data" erro={erros.data ?? avisoDoDia} dica={dicaDoDia}>
            {({ name: _nome, ...atributos }) => <EntradaDeData {...atributos} valor={campos.data} min={hoje()} aoMudar={(data) => mudar({ data })} />}
          </CampoDoForm>
          <fieldset className={erros.hora ? 'campo campo--erro campo-horario' : 'campo campo-horario'}>
            <legend className="campo__rotulo">Horário de início</legend>
            <HoraEMinuto hora={campos.hora} minuto={campos.minuto} aoMudar={mudar} erro={Boolean(erros.hora)} />
            {erros.hora && <span className="campo__erro">{erros.hora}</span>}
          </fieldset>
        </>
      )}
      <CampoDoForm rotulo="Duração" nome="duracaoMinutos" erro={erros.duracaoMinutos}>
        {(atributos) => <Combobox {...atributos} opcoes={OPCOES_DE_DURACAO} valor={campos.duracaoMinutos} aoEscolher={(duracaoMinutos) => mudar({ duracaoMinutos })} placeholder="Duração" />}
      </CampoDoForm>
      <CampoDoForm rotulo={textosDasVagas.rotulo} nome="vagas" erro={erros.vagas} dica={textosDasVagas.dica}>
        {(atributos) => <input {...atributos} type="number" min={2} max={60} inputMode="numeric" value={campos.vagas} onChange={(e) => mudar({ vagas: e.target.value })} />}
      </CampoDoForm>
      {depois}
      <fieldset className="campo campo-tipo">
        <legend className="campo__rotulo">Tipo de jogo</legend>
        <div className="campo-tipo__colunas">
          <Seletor nome="jogadoresPorLado" rotulo="Formato" opcoes={FORMATOS} valor={campos.jogadoresPorLado} aoEscolher={(jogadoresPorLado) => mudar({ jogadoresPorLado })} />
          <Seletor nome="piso" rotulo="Piso" opcoes={PISOS} valor={campos.piso} aoEscolher={(piso) => mudar({ piso })} />
        </div>
      </fieldset>
    </div>
  )
}

type PropsDaHora = { hora: string; minuto: string; aoMudar: (parcial: { hora?: string; minuto?: string }) => void; erro?: boolean; sufixo?: string }

/** "20 : 00": hora e minuto lado a lado. O sufixo separa os campos de cada linha do mensal (hora-1, minuto-1). */
export function HoraEMinuto({ hora, minuto, aoMudar, erro, sufixo = '' }: PropsDaHora) {
  return (
    <div className="campo-horario__partes">
      <Seletor nome={`hora${sufixo}`} rotulo="Hora" opcoes={HORAS} valor={hora} aoEscolher={(valor) => aoMudar({ hora: valor })} erro={erro} />
      <span aria-hidden="true">:</span>
      <Seletor nome={`minuto${sufixo}`} rotulo="Minuto" opcoes={MINUTOS} valor={minuto} aoEscolher={(valor) => aoMudar({ minuto: valor })} erro={erro} />
    </div>
  )
}

type PropsDoSeletor = { nome: string; rotulo: string; opcoes: Opcao[]; valor: string; aoEscolher: (valor: string) => void; erro?: boolean }

/** Combobox com o rótulo pequeno em cima (as partes do horário e as colunas do tipo de jogo). */
export function Seletor({ nome, rotulo, opcoes, valor, aoEscolher, erro }: PropsDoSeletor) {
  return (
    <label className="seletor">
      <span className="seletor__rotulo">{rotulo}</span>
      <Combobox id={nome} name={nome} opcoes={opcoes} valor={valor} aoEscolher={aoEscolher} placeholder={rotulo} aria-invalid={erro} />
    </label>
  )
}

import type { ReactNode } from 'react'
import CampoDoForm from '../componentes/CampoDoForm.tsx'
import Combobox, { type Opcao } from '../componentes/Combobox.tsx'
import EntradaDeData from '../componentes/EntradaDeData.tsx'
import { FORMATOS, GENEROS, HORAS, hoje, MINUTOS, OPCOES_DE_DURACAO, PISOS, type CamposDoJogo, type ErrosDoJogo } from './campos.ts'

export type PropsDosCampos = {
  campos: CamposDoJogo
  erros: ErrosDoJogo
  mudar: (parcial: Partial<CamposDoJogo>) => void
}

type Props = PropsDosCampos & {
  /** Texto de ajuda do dia (ex.: "Todo domingo, a partir de 20/12/2026" no mensal). */
  dicaDoDia?: string
  /** Aviso no próprio campo do dia (ex.: conflito com o horário do mensal). */
  avisoDoDia?: string
  /** Campo a mais no começo (ex.: "Do mensal" no avulso); a grade passa a 4 colunas para caber sem rolar. */
  antes?: ReactNode
}

/** Passo 1 (Informações gerais): nome, local, dia, horário, duração, vagas e o tipo de jogo em 3 colunas. */
export default function CamposGerais({ campos, erros, mudar, dicaDoDia, avisoDoDia, antes }: Props) {
  return (
    <div className={antes ? 'campos-do-jogo campos-do-jogo--4' : 'campos-do-jogo'}>
      {antes}
      <CampoDoForm rotulo="Nome do jogo" nome="nome" erro={erros.nome}>
        {(atributos) => <input {...atributos} value={campos.nome} maxLength={60} placeholder="Ex.: Pelada de Domingo" onChange={(e) => mudar({ nome: e.target.value })} />}
      </CampoDoForm>
      <CampoDoForm rotulo="Local" nome="local" erro={erros.local} dica="O nome da quadra.">
        {(atributos) => <input {...atributos} value={campos.local} maxLength={80} placeholder="Ex.: Final 614" onChange={(e) => mudar({ local: e.target.value })} />}
      </CampoDoForm>
      <CampoDoForm rotulo="Dia" nome="data" erro={erros.data ?? avisoDoDia} dica={dicaDoDia}>
        {(atributos) => (
          <EntradaDeData id={atributos.id} valor={campos.data} min={hoje()} aoMudar={(data) => mudar({ data })} aria-invalid={atributos['aria-invalid']} aria-describedby={atributos['aria-describedby']} />
        )}
      </CampoDoForm>
      <fieldset className={erros.hora ? 'campo campo--erro campo-horario' : 'campo campo-horario'}>
        <legend className="campo__rotulo">Horário de início</legend>
        <div className="campo-horario__partes">
          <Seletor nome="hora" rotulo="Hora" opcoes={HORAS} valor={campos.hora} aoEscolher={(hora) => mudar({ hora })} erro={Boolean(erros.hora)} />
          <span aria-hidden="true">:</span>
          <Seletor nome="minuto" rotulo="Minuto" opcoes={MINUTOS} valor={campos.minuto} aoEscolher={(minuto) => mudar({ minuto })} erro={Boolean(erros.hora)} />
        </div>
        {erros.hora && <span className="campo__erro">{erros.hora}</span>}
      </fieldset>
      <CampoDoForm rotulo="Duração" nome="duracaoMinutos" erro={erros.duracaoMinutos}>
        {(atributos) => <Combobox {...atributos} opcoes={OPCOES_DE_DURACAO} valor={campos.duracaoMinutos} aoEscolher={(duracaoMinutos) => mudar({ duracaoMinutos })} placeholder="Duração" />}
      </CampoDoForm>
      <CampoDoForm rotulo="Nº de vagas" nome="vagas" erro={erros.vagas} dica="Sugestão: 2 x jogadores por lado + 2.">
        {(atributos) => <input {...atributos} type="number" min={2} max={60} inputMode="numeric" value={campos.vagas} onChange={(e) => mudar({ vagas: e.target.value })} />}
      </CampoDoForm>
      <fieldset className="campo campo-tipo">
        <legend className="campo__rotulo">Tipo de jogo</legend>
        <div className="campo-tipo__colunas">
          <Seletor nome="jogadoresPorLado" rotulo="Formato" opcoes={FORMATOS} valor={campos.jogadoresPorLado} aoEscolher={(jogadoresPorLado) => mudar({ jogadoresPorLado })} />
          <Seletor nome="piso" rotulo="Piso" opcoes={PISOS} valor={campos.piso} aoEscolher={(piso) => mudar({ piso })} />
          <Seletor nome="genero" rotulo="Gênero" opcoes={GENEROS} valor={campos.genero} aoEscolher={(genero) => mudar({ genero })} />
        </div>
      </fieldset>
    </div>
  )
}

type PropsDoSeletor = { nome: string; rotulo: string; opcoes: Opcao[]; valor: string; aoEscolher: (valor: string) => void; erro?: boolean }

/** Combobox com o rótulo pequeno em cima (as partes do horário e as 3 colunas do tipo de jogo). */
function Seletor({ nome, rotulo, opcoes, valor, aoEscolher, erro }: PropsDoSeletor) {
  return (
    <label className="seletor">
      <span className="seletor__rotulo">{rotulo}</span>
      <Combobox id={nome} name={nome} opcoes={opcoes} valor={valor} aoEscolher={aoEscolher} placeholder={rotulo} aria-invalid={erro} />
    </label>
  )
}

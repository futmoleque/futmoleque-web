import CampoDoForm from '../componentes/CampoDoForm.tsx'
import Combobox from '../componentes/Combobox.tsx'
import type { DiaDaSemana } from './api.ts'
import { HoraEMinuto } from './CamposGerais.tsx'
import { DIAS_DA_SEMANA, ORDEM_DOS_DIAS } from './formato.ts'
import { alternarDia, comJogosPorSemana, diaDaLinhaEditavel, MAXIMO_DE_JOGOS, mudarLinha, type ErrosDosHorarios, type HorariosDoMensal } from './horarios.ts'

type Props = {
  horarios: HorariosDoMensal
  erros: ErrosDosHorarios
  /** Duração dos jogos, para sugerir o horário da linha nova logo depois da anterior. */
  duracao: number
  aoMudar: (horarios: HorariosDoMensal) => void
}

const OPCOES_DE_JOGOS = Array.from({ length: MAXIMO_DE_JOGOS }, (_, i) => ({ valor: String(i + 1), rotulo: String(i + 1) }))
const SIGLAS: Record<DiaDaSemana, string> = { domingo: 'Dom', segunda: 'Seg', terca: 'Ter', quarta: 'Qua', quinta: 'Qui', sexta: 'Sex', sabado: 'Sáb' }

/** "Jogos por semana": de 1 a 7. Mudar reparte as linhas de horário. */
export function CampoJogosPorSemana({ horarios, duracao, aoMudar }: Omit<Props, 'erros'>) {
  return (
    <CampoDoForm rotulo="Jogos por semana" nome="jogosPorSemana">
      {(atributos) => (
        <Combobox {...atributos} opcoes={OPCOES_DE_JOGOS} valor={String(horarios.jogosPorSemana)} aoEscolher={(valor) => aoMudar(comJogosPorSemana(horarios, Number(valor), duracao))} />
      )}
    </CampoDoForm>
  )
}

/**
 * Os dias da semana (escolha simples com 1 jogo; com mais, até tantos dias quanto os jogos) e uma linha
 * por jogo ("Jogo 1", "Jogo 2"...) com o horário de início e, quando há menos dias que jogos, o dia da linha.
 */
export function CamposDosHorarios({ horarios, erros, duracao, aoMudar }: Props) {
  const simples = horarios.jogosPorSemana === 1
  const cheio = !simples && horarios.dias.length >= horarios.jogosPorSemana
  const dica = simples ? 'O mensal repete toda semana nesse dia.' : `Até ${horarios.jogosPorSemana} dias. Num dia só, todos os jogos ficam nele.`
  return (
    <>
      <fieldset className={erros.dias ? 'campo campo--erro opcoes dias-do-mensal' : 'campo opcoes dias-do-mensal'} aria-describedby="dias-dica">
        <legend className="campo__rotulo">Dias da semana</legend>
        <div className="opcoes__lista">
          {ORDEM_DOS_DIAS.map((dia) => {
            const marcado = horarios.dias.includes(dia)
            return (
              <label key={dia} className="opcao" title={DIAS_DA_SEMANA[dia]}>
                <input
                  type={simples ? 'radio' : 'checkbox'}
                  name="dias"
                  value={dia}
                  checked={marcado}
                  disabled={cheio && !marcado}
                  aria-label={DIAS_DA_SEMANA[dia]}
                  onChange={() => aoMudar(alternarDia(horarios, dia, duracao))}
                />
                <span aria-hidden="true">{SIGLAS[dia]}</span>
              </label>
            )
          })}
        </div>
        {erros.dias ? (
          <span className="campo__erro">{erros.dias}</span>
        ) : (
          <span id="dias-dica" className="campo__dica">
            {dica}
          </span>
        )}
      </fieldset>
      <fieldset className="campo horarios-do-mensal">
        <legend className="campo__rotulo">Horários</legend>
        <ol className="horarios-do-mensal__linhas">
          {horarios.linhas.map((_, i) => (
            <LinhaDoHorario key={i} indice={i} horarios={horarios} erro={erros.linhas[i]} aoMudar={aoMudar} />
          ))}
        </ol>
      </fieldset>
    </>
  )
}

type PropsDaLinha = { indice: number; horarios: HorariosDoMensal; erro?: string; aoMudar: (horarios: HorariosDoMensal) => void }

function LinhaDoHorario({ indice, horarios, erro, aoMudar }: PropsDaLinha) {
  const linha = horarios.linhas[indice]
  const numero = indice + 1
  const opcoesDeDia = horarios.dias.map((dia) => ({ valor: dia, rotulo: DIAS_DA_SEMANA[dia] }))
  const mudar = (parcial: Parameters<typeof mudarLinha>[2]) => aoMudar(mudarLinha(horarios, indice, parcial))
  return (
    <li className={erro ? 'linha-de-horario linha-de-horario--erro' : 'linha-de-horario'} aria-label={`Jogo ${numero}`}>
      <div className="linha-de-horario__cabeca">
        <span className="linha-de-horario__nome">Jogo {numero}</span>
        {diaDaLinhaEditavel(horarios) ? (
          <label className="seletor">
            <span className="seletor__rotulo">Dia</span>
            <Combobox id={`dia-${numero}`} name={`dia-${numero}`} opcoes={opcoesDeDia} valor={linha.dia} aoEscolher={(dia) => mudar({ dia: dia as DiaDaSemana })} placeholder="Dia" />
          </label>
        ) : (
          <span className="linha-de-horario__dia">{linha.dia ? DIAS_DA_SEMANA[linha.dia] : 'Sem dia'}</span>
        )}
      </div>
      <HoraEMinuto sufixo={`-${numero}`} hora={linha.hora} minuto={linha.minuto} aoMudar={mudar} erro={Boolean(erro)} />
      {erro && <span className="campo__erro linha-de-horario__erro">{erro}</span>}
    </li>
  )
}

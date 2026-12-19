import { useRef, useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import type { Perfil } from '../api/cliente.ts'
import { isoParaTexto, limitesDoNascimento, mascararCelular, mascararData, PES, textoParaIso, validarDados, type ErrosDosDados } from '../cadastro/dados.ts'
import Ilustrado from '../cadastro/Ilustrado.tsx'
import { ILUSTRACAO_DO_PE } from '../cadastro/ilustracoes.ts'
import { useCidades, useEstados } from '../cadastro/localidades.ts'
import { erroNoCadastro, PASSOS } from '../cadastro/passos.ts'
import TelaDoCadastro from '../cadastro/TelaDoCadastro.tsx'
import CampoDoForm, { ErroDoCampo } from '../componentes/CampoDoForm.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import Combobox from '../componentes/Combobox.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { usePerfil, useSalvarDados } from '../sessao/sessao.ts'

/**
 * Passo 1 do cadastro completo (SCRUM-30 e SCRUM-110): dados do jogador. A trava (RotaProtegida) traz para cá
 * quem ainda não salvou o passo. O formulário vem pré-preenchido com o que já estiver salvo (contas antigas já
 * têm o nome). Avançar salva (PUT /contas/perfil/dados) e vai para o passo 2; se der erro, fica e avisa.
 */
export default function CadastroDados() {
  return (
    <TelaDoCadastro passo={1}>
      <FormularioDosDados salvos={usePerfil().data!.dados} />
    </TelaDoCadastro>
  )
}

type Salvos = Perfil['dados']

function FormularioDosDados({ salvos }: { salvos: Salvos }) {
  const salvar = useSalvarDados()
  const navegar = useNavigate()
  const notificar = useNotificar()
  const [erros, setErros] = useState<ErrosDosDados>({})
  const [uf, setUf] = useState(salvos?.uf ?? '')
  const [cidade, setCidade] = useState(salvos?.cidadeId != null ? String(salvos.cidadeId) : '')
  const estados = useEstados()
  const cidades = useCidades(uf)

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const resultado = validarDados(Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>)
    setErros(resultado.erros)
    if (!resultado.dados) return
    salvar.mutate(resultado.dados, { onSuccess: () => navegar(PASSOS[1]), onError: (erro) => notificar(erroNoCadastro(erro)) })
  }

  function escolherUf(nova: string) {
    if (nova !== uf) setCidade('')
    setUf(nova)
  }

  return (
    <form className="cartao cartao--largo" onSubmit={enviar} noValidate>
      <CabecaDoCartao eyebrow="Passo 1 de 3" titulo="Seus dados" />
      <div className="campos-lado-a-lado">
        <Campo rotulo="Nome completo" nome="nome" erro={erros.nome} autoComplete="name" padrao={salvos?.nome} dica="Só você vê." />
        <Campo rotulo="Apelido (opcional)" nome="apelido" erro={erros.apelido} autoComplete="nickname" maxLength={20} padrao={salvos?.apelido} dica="Vai na carta e no topo." />
      </div>
      <div className="campos-lado-a-lado">
        <CampoDeData erro={erros.dataNascimento} padrao={salvos?.dataNascimento ?? undefined} />
        <CampoDoCelular erro={erros.celular} padrao={salvos?.celular ?? undefined} />
      </div>
      <div className="campos-lado-a-lado campos-lado-a-lado--local">
        <CampoDoForm rotulo="UF" nome="uf" erro={erros.uf ?? (estados.isError ? 'Não deu para carregar os estados.' : undefined)}>
          {(atributos) => (
            <Combobox {...atributos} opcoes={estados.data ?? []} valor={uf} aoEscolher={escolherUf} placeholder={estados.isPending ? 'Carregando...' : 'Digite ou escolha'} />
          )}
        </CampoDoForm>
        <CampoDoForm rotulo="Cidade" nome="cidadeId" erro={erros.cidadeId ?? (cidades.isError ? 'Não deu para carregar as cidades.' : undefined)}>
          {(atributos) => (
            <Combobox
              {...atributos}
              opcoes={cidades.data ?? []}
              valor={cidade}
              aoEscolher={setCidade}
              disabled={!uf}
              placeholder={!uf ? 'Escolha a UF primeiro' : cidades.isPending ? 'Carregando...' : 'Digite para buscar'}
            />
          )}
        </CampoDoForm>
      </div>
      <fieldset className="campo opcoes" aria-describedby={erros.peDominante ? 'peDominante-erro' : undefined}>
        <legend className="campo__rotulo">Pé dominante</legend>
        <div className="ilustrados ilustrados--pes">
          {PES.map((pe) => (
            <label key={pe.valor} className="ilustrado ilustrado--pe">
              <input type="radio" name="peDominante" value={pe.valor} defaultChecked={salvos?.peDominante === pe.valor} aria-label={pe.rotulo} />
              <Ilustrado imagem={ILUSTRACAO_DO_PE[pe.valor]} rotulo={pe.rotulo} sigla={pe.detalhe} />
            </label>
          ))}
        </div>
        {erros.peDominante && <ErroDoCampo id="peDominante-erro">{erros.peDominante}</ErroDoCampo>}
      </fieldset>
      <button type="submit" className="botao botao--largo" disabled={salvar.isPending}>
        {salvar.isPending ? 'Salvando...' : 'Avançar'}
      </button>
    </form>
  )
}

/**
 * Nascimento: dá para digitar (máscara dd/mm/aaaa) ou escolher no calendário do navegador pelo botão.
 * O calendário é um input date escondido, sem name, que fica em sincronia com o texto e respeita os limites de idade.
 */
function CampoDeData({ erro, padrao }: { erro?: string; padrao?: string }) {
  const [texto, setTexto] = useState(padrao ? isoParaTexto(padrao) : '')
  const calendario = useRef<HTMLInputElement>(null)
  const limites = limitesDoNascimento()

  function abrirCalendario() {
    try {
      calendario.current?.showPicker()
    } catch {
      calendario.current?.focus()
    }
  }

  return (
    <CampoDoForm rotulo="Nascimento" nome="dataNascimento" erro={erro}>
      {(atributos) => (
        <div className="campo-data">
          <input
            {...atributos}
            value={texto}
            onChange={(evento) => setTexto(mascararData(evento.target.value))}
            inputMode="numeric"
            placeholder="dd/mm/aaaa"
            autoComplete="bday"
          />
          <button type="button" className="campo-data__botao" aria-label="Abrir o calendário" onClick={abrirCalendario}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
          </button>
          <input
            ref={calendario}
            type="date"
            className="campo-data__calendario"
            tabIndex={-1}
            aria-hidden="true"
            min={limites.min}
            max={limites.max}
            value={textoParaIso(texto) ?? ''}
            onChange={(evento) => evento.target.value && setTexto(isoParaTexto(evento.target.value))}
          />
        </div>
      )}
    </CampoDoForm>
  )
}

type CampoProps = { rotulo: string; nome: string; erro?: string; dica?: string; autoComplete?: string; maxLength?: number; padrao?: string | null }

function Campo({ rotulo, nome, erro, dica, autoComplete, maxLength, padrao }: CampoProps) {
  return (
    <CampoDoForm rotulo={rotulo} nome={nome} erro={erro} dica={dica}>
      {(atributos) => <input {...atributos} autoComplete={autoComplete} maxLength={maxLength} defaultValue={padrao ?? undefined} />}
    </CampoDoForm>
  )
}

function CampoDoCelular({ erro, padrao }: { erro?: string; padrao?: string }) {
  const [valor, setValor] = useState(mascararCelular(padrao ?? ''))
  return (
    <CampoDoForm rotulo="Celular" nome="celular" erro={erro}>
      {(atributos) => (
        <input
          {...atributos}
          type="tel"
          value={valor}
          onChange={(evento) => setValor(mascararCelular(evento.target.value))}
          inputMode="numeric"
          placeholder="(11) 98765-4321"
          autoComplete="tel-national"
        />
      )}
    </CampoDoForm>
  )
}


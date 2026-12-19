import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import type { Perfil } from '../api/cliente.ts'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import Combobox from '../componentes/Combobox.tsx'
import { Aviso, Dado } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { IDADE_MINIMA, isoParaTexto, limitesDoNascimento, mascararCelular, mascararData, PES, textoParaIso, validarDados, type ErrosDosDados } from '../cadastro/dados.ts'
import { useCidades, useEstados } from '../cadastro/localidades.ts'
import { usePerfil, useSalvarDados } from '../sessao/sessao.ts'

const hero = {
  pilula: 'Cadastro do jogador',
  titulo: (
    <>
      Monte sua <em>cartinha</em>.
    </>
  ),
  texto: (
    <>
      <b>Seus dados</b>, depois <b>posições</b> e <b>atributos</b>.
    </>
  ),
  metadados: [
    ['Passo', '1 de 3'],
    ['Idade', `${IDADE_MINIMA}+`],
    ['Celular', 'só você vê'],
  ] as [string, string][],
}

/**
 * Passo 1 do cadastro completo (SCRUM-30 e SCRUM-110): dados do jogador, salvos com PUT /contas/perfil/dados.
 * A trava (RotaProtegida) traz para cá quem tem o cadastro incompleto. O formulário vem pré-preenchido com o que
 * já estiver salvo (contas antigas já têm o nome). Avançar salva e mostra o próximo passo.
 */
export default function CadastroDados() {
  const dados = usePerfil().data!.dados
  const passoSalvo = dados?.cidadeId != null
  const [editando, setEditando] = useState(!passoSalvo)

  return (
    <TelaDeConta hero={hero} larga>
      {editando || !passoSalvo ? <FormularioDosDados salvos={dados} aoSalvar={() => setEditando(false)} /> : <PassoSalvo aoEditar={() => setEditando(true)} />}
    </TelaDeConta>
  )
}

function PassoSalvo({ aoEditar }: { aoEditar: () => void }) {
  return (
    <section className="cartao cartao--largo">
      <CabecaDoCartao eyebrow="Passo 1 de 3" titulo="Dados salvos" />
      <Aviso tipo="sucesso">Passo 1 salvo. Seus dados já estão no perfil.</Aviso>
      <Dado rotulo="Próximo passo · 2 de 3">Posições em campo: a principal e, se quiser, a secundária.</Dado>
      <Aviso tipo="nota">A tela das posições chega na próxima entrega. Até lá, o cadastro fica pendente.</Aviso>
      <button type="button" className="botao botao--secundario botao--largo" onClick={aoEditar}>
        Editar meus dados
      </button>
    </section>
  )
}

type Salvos = Perfil['dados']

function FormularioDosDados({ salvos, aoSalvar }: { salvos: Salvos; aoSalvar: () => void }) {
  const salvar = useSalvarDados()
  const [erros, setErros] = useState<ErrosDosDados>({})
  const [uf, setUf] = useState(salvos?.uf ?? '')
  const [cidade, setCidade] = useState(salvos?.cidadeId != null ? String(salvos.cidadeId) : '')
  const estados = useEstados()
  const cidades = useCidades(uf)

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const resultado = validarDados(Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>)
    setErros(resultado.erros)
    if (resultado.dados) salvar.mutate(resultado.dados, { onSuccess: aoSalvar })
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
        <div className="opcoes__lista">
          {PES.map((pe) => (
            <label key={pe.valor} className="opcao">
              <input type="radio" name="peDominante" value={pe.valor} defaultChecked={salvos?.peDominante === pe.valor} />
              <span>{pe.rotulo}</span>
            </label>
          ))}
        </div>
        {erros.peDominante && <ErroDoCampo id="peDominante-erro">{erros.peDominante}</ErroDoCampo>}
      </fieldset>
      {salvar.error && <Aviso tipo="erro">{salvar.error.message}</Aviso>}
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

type AtributosDoCampo = { id: string; name: string; 'aria-invalid': boolean; 'aria-describedby'?: string }

type CampoDoFormProps = { rotulo: string; nome: string; erro?: string; dica?: string; children: (atributos: AtributosDoCampo) => ReactNode }

/** Rótulo, controle, dica e erro do campo, ligados por id para os leitores de tela. */
function CampoDoForm({ rotulo, nome, erro, dica, children }: CampoDoFormProps) {
  const idDaDica = dica ? `${nome}-dica` : undefined
  const idDoErro = erro ? `${nome}-erro` : undefined
  const descricao = [idDoErro, idDaDica].filter(Boolean).join(' ') || undefined
  return (
    <div className={erro ? 'campo campo--erro' : 'campo'}>
      <label className="campo__rotulo" htmlFor={nome}>
        {rotulo}
      </label>
      {children({ id: nome, name: nome, 'aria-invalid': Boolean(erro), 'aria-describedby': descricao })}
      {erro && <ErroDoCampo id={idDoErro!}>{erro}</ErroDoCampo>}
      {dica && !erro && (
        <span id={idDaDica} className="campo__dica">
          {dica}
        </span>
      )}
    </div>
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

function ErroDoCampo({ id, children }: { id: string; children: ReactNode }) {
  return (
    <span id={id} className="campo__erro">
      {children}
    </span>
  )
}

import { useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { ErroDaApi, type Perfil } from '../api/cliente.ts'
import { isoParaTexto, limitesDoNascimento, mascararCelular, mascararData, textoParaIso, validarDados, type ErrosDosDados } from '../cadastro/dados.ts'
import { useCidades, useEstados } from '../cadastro/localidades.ts'
import { erroNoCadastro, PASSOS } from '../cadastro/passos.ts'
import AcoesDoPasso from '../cadastro/AcoesDoPasso.tsx'
import TelaDoCadastro from '../cadastro/TelaDoCadastro.tsx'
import Cartinha from '../cartinha/Cartinha.tsx'
import { cartinhaDoPerfil, lerComoDataUrl, prepararFoto, useFotoDoPerfil, type NomeNaCarta, type PreviaDaCarta } from '../cartinha/foto.ts'
import CampoDoForm from '../componentes/CampoDoForm.tsx'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import Combobox from '../componentes/Combobox.tsx'
import { useNotificar } from '../componentes/notificacoes.ts'
import { useEnviarFoto, usePerfilLogado, useSalvarDados } from '../sessao/sessao.ts'

/**
 * Passo 1 do cadastro completo (SCRUM-30 e SCRUM-110): dados do jogador. A trava (RotaProtegida) traz para cá
 * quem ainda não salvou o passo. O formulário vem pré-preenchido com o que já estiver salvo (contas antigas já
 * têm o nome). Avançar salva (PUT /contas/perfil/dados) e vai para o passo 2; se der erro, fica e avisa.
 * Ao lado, a foto e a prévia da cartinha. Quem está editando (cadastro completo) tem o Voltar ao perfil.
 */
export default function CadastroDados() {
  return (
    <TelaDoCadastro passo={1}>
      <FormularioDosDados perfil={usePerfilLogado()} />
    </TelaDoCadastro>
  )
}

function FormularioDosDados({ perfil }: { perfil: Perfil }) {
  const salvos = perfil.dados
  const salvar = useSalvarDados()
  const navegar = useNavigate()
  const notificar = useNotificar()
  const [erros, setErros] = useState<ErrosDosDados>({})
  const [uf, setUf] = useState(salvos?.uf ?? '')
  const [cidade, setCidade] = useState(salvos?.cidadeId != null ? String(salvos.cidadeId) : '')
  const [previa, setPrevia] = useState<PreviaDaCarta>({ nome: salvos?.nome ?? '', apelido: salvos?.apelido ?? '', nomeNaCarta: salvos?.nomeNaCarta ?? 'apelido' })
  const estados = useEstados()
  const cidades = useCidades(uf)
  // Quem já tem o cadastro completo está editando: o Voltar do passo 1 leva ao perfil.
  const [editando] = useState(perfil.cadastroCompleto)

  function atualizarPrevia(evento: FormEvent<HTMLFormElement>) {
    const campos = new FormData(evento.currentTarget)
    setPrevia((atual) => ({ ...atual, nome: String(campos.get('nome') ?? ''), apelido: String(campos.get('apelido') ?? '') }))
  }

  const escolherNomeNaCarta = (nomeNaCarta: NomeNaCarta) => setPrevia((atual) => ({ ...atual, nomeNaCarta }))

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const resultado = validarDados(Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>)
    setErros(resultado.erros)
    if (!resultado.dados) return
    salvar.mutate(resultado.dados, {
      onSuccess: () => navegar(PASSOS[1]),
      onError: (erro) => {
        // Apelido de outro jogador: o erro vai no próprio campo.
        const apelido = erro instanceof ErroDaApi ? erro.campos.apelido?.[0] : undefined
        if (apelido) setErros({ apelido })
        else notificar(erroNoCadastro(erro))
      },
    })
  }

  function escolherUf(nova: string) {
    if (nova !== uf) setCidade('')
    setUf(nova)
  }

  return (
    <form className="cartao cartao--largo passo-dados" onSubmit={enviar} onChange={atualizarPrevia} noValidate>
      <CabecaDoCartao eyebrow="Passo 1 de 4" titulo="Seus dados e foto" />
      <div className="passo-dados__corpo">
        <div className="passo-dados__campos">
          <div className="campos-lado-a-lado">
            <Campo rotulo="Nome completo" nome="nome" erro={erros.nome} autoComplete="name" padrao={salvos?.nome} />
            <CampoDoForm rotulo="E-mail" nome="email-da-conta">
              {(atributos) => <input {...atributos} name={undefined} value={perfil.email} readOnly />}
            </CampoDoForm>
          </div>
          <div className="campos-lado-a-lado">
            <Campo rotulo="Apelido (opcional)" nome="apelido" erro={erros.apelido} autoComplete="nickname" maxLength={20} padrao={salvos?.apelido} />
            <EscolhaDoNomeNaCarta escolha={previa.nomeNaCarta} temApelido={Boolean(previa.apelido.trim())} aoEscolher={escolherNomeNaCarta} />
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
        </div>
        <FotoDaCartinha perfil={perfil} previa={previa} />
      </div>
      <AcoesDoPasso voltar={editando ? '/perfil' : undefined} rotuloDoVoltar="Voltar ao perfil" enviando={salvar.isPending} />
    </form>
  )
}

type PropsDaEscolha = { escolha: NomeNaCarta; temApelido: boolean; aoEscolher: (escolha: NomeNaCarta) => void }

/** "Nome na carta": o apelido (padrão) ou o nome. Sem apelido digitado, Apelido fica desabilitado e vale o nome. */
function EscolhaDoNomeNaCarta({ escolha, temApelido, aoEscolher }: PropsDaEscolha) {
  const marcada = temApelido ? escolha : 'nome'
  const opcoes: [NomeNaCarta, string][] = [
    ['apelido', 'Apelido'],
    ['nome', 'Nome'],
  ]
  return (
    <fieldset className="campo opcoes nome-na-carta" aria-describedby="nome-na-carta-dica">
      <legend className="campo__rotulo">Nome na carta</legend>
      <div className="opcoes__lista">
        {opcoes.map(([valor, rotulo]) => (
          <label key={valor} className="opcao">
            <input
              type="radio"
              name="nomeNaCarta"
              value={valor}
              checked={marcada === valor}
              disabled={valor === 'apelido' && !temApelido}
              onChange={() => aoEscolher(valor)}
            />
            <span>{rotulo}</span>
          </label>
        ))}
      </div>
      <span id="nome-na-carta-dica" className="campo__dica">
        {temApelido ? 'O que aparece na sua cartinha.' : 'Sem apelido, a carta mostra o nome.'}
      </span>
    </fieldset>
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


/**
 * Foto da cartinha: ao escolher, a imagem é reduzida no navegador e enviada na hora (PUT /contas/perfil/foto).
 * Ao lado, a prévia da cartinha na cor da categoria, com o apelido ou o nome escolhido, como está sendo digitado.
 */
function FotoDaCartinha({ perfil, previa }: { perfil: Perfil; previa: PreviaDaCarta }) {
  const salva = useFotoDoPerfil(perfil.cartinha.fotoAtualizadaEm).data
  const enviar = useEnviarFoto()
  const notificar = useNotificar()
  const [escolhida, setEscolhida] = useState<{ nome: string; url: string } | null>(null)
  const [recortando, setRecortando] = useState(false)

  async function escolher(evento: ChangeEvent<HTMLInputElement>) {
    const arquivo = evento.target.files?.[0]
    evento.target.value = ''
    if (!arquivo) return
    setRecortando(true)
    try {
      const preparada = await prepararFoto(arquivo)
      setEscolhida({ nome: arquivo.name, url: await lerComoDataUrl(preparada) })
      enviar.mutate(preparada, { onError: (erro) => notificar(erroNoCadastro(erro)) })
    } catch {
      notificar({ tipo: 'erro', titulo: 'Foto não enviada', mensagem: 'Escolha uma imagem JPG, PNG ou WebP.' })
    } finally {
      setRecortando(false)
    }
  }

  const situacao = recortando ? 'Recortando o jogador...' : enviar.isPending ? 'Enviando...' : enviar.isError ? 'Não foi enviada' : escolhida ? `✓ ${escolhida.nome} (enviada)` : salva ? '✓ Foto salva' : 'JPG, PNG ou WebP'

  return (
    <div className="passo-dados__foto">
      <label className="envio-de-foto">
        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={escolher} disabled={recortando || enviar.isPending} />
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
          <circle cx="12" cy="13" r="3.5" />
        </svg>
        <strong>{salva || escolhida ? 'Trocar foto do jogador' : 'Enviar foto do jogador'}</strong>
        <span>{situacao}</span>
      </label>
      <Cartinha {...cartinhaDoPerfil(perfil, escolhida?.url ?? salva, previa)} />
    </div>
  )
}

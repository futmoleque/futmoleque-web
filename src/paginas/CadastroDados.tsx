import { useState, type FormEvent, type ReactNode } from 'react'
import { CabecaDoCartao } from '../componentes/Cartao.tsx'
import { Aviso } from '../componentes/Formulario.tsx'
import TelaDeConta from '../componentes/TelaDeConta.tsx'
import { IDADE_MINIMA, mascararCelular, mascararData, PES, UFS, validarDados, type DadosPessoais, type ErrosDosDados } from '../cadastro/dados.ts'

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

type Props = { aoAvancar?: (dados: DadosPessoais) => void }

/** Passo 1 do cadastro completo (SCRUM-30): dados do jogador, com validação e máscaras. Salvar ao avançar vem no SCRUM-110. */
export default function CadastroDados({ aoAvancar }: Props) {
  const [erros, setErros] = useState<ErrosDosDados>({})
  const [conferido, setConferido] = useState(false)

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault()
    const resultado = validarDados(Object.fromEntries(new FormData(evento.currentTarget)) as Record<string, string>)
    setErros(resultado.erros)
    setConferido(resultado.dados !== null)
    if (resultado.dados) aoAvancar?.(resultado.dados)
  }

  return (
    <TelaDeConta hero={hero}>
      <form className="cartao cartao--compacto" onSubmit={enviar} noValidate>
        <CabecaDoCartao eyebrow="Passo 1 de 3" titulo="Seus dados" />
        <div className="campos-lado-a-lado">
          <Campo rotulo="Nome completo" nome="nome" erro={erros.nome} autoComplete="name" dica="Só você vê." />
          <Campo rotulo="Apelido" nome="apelido" erro={erros.apelido} autoComplete="nickname" maxLength={20} dica="Vai na carta." />
        </div>
        <div className="campos-lado-a-lado">
          <CampoComMascara rotulo="Nascimento" nome="dataNascimento" erro={erros.dataNascimento} mascarar={mascararData} placeholder="dd/mm/aaaa" autoComplete="bday" />
          <CampoComMascara rotulo="Celular" nome="celular" erro={erros.celular} mascarar={mascararCelular} placeholder="(11) 98765-4321" autoComplete="tel-national" />
        </div>
        <div className="campos-lado-a-lado campos-lado-a-lado--cidade">
          <Campo rotulo="Cidade" nome="cidade" erro={erros.cidade} autoComplete="address-level2" />
          <CampoDoForm rotulo="UF" nome="uf" erro={erros.uf}>
            {(atributos) => (
              <select {...atributos} autoComplete="address-level1" defaultValue="">
                <option value="" disabled>
                  --
                </option>
                {UFS.map((uf) => (
                  <option key={uf}>{uf}</option>
                ))}
              </select>
            )}
          </CampoDoForm>
        </div>
        <fieldset className="campo opcoes" aria-describedby={erros.peDominante ? 'peDominante-erro' : undefined}>
          <legend className="campo__rotulo">Pé dominante</legend>
          <div className="opcoes__lista">
            {PES.map((pe) => (
              <label key={pe.valor} className="opcao">
                <input type="radio" name="peDominante" value={pe.valor} />
                <span>{pe.rotulo}</span>
              </label>
            ))}
          </div>
          {erros.peDominante && <ErroDoCampo id="peDominante-erro">{erros.peDominante}</ErroDoCampo>}
        </fieldset>
        {conferido && <Aviso tipo="sucesso">Dados conferidos.</Aviso>}
        <button type="submit" className="botao botao--largo">
          Avançar
        </button>
      </form>
    </TelaDeConta>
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

type CampoProps = { rotulo: string; nome: string; erro?: string; dica?: string; autoComplete?: string; maxLength?: number }

function Campo({ rotulo, nome, erro, dica, autoComplete, maxLength }: CampoProps) {
  return (
    <CampoDoForm rotulo={rotulo} nome={nome} erro={erro} dica={dica}>
      {(atributos) => <input {...atributos} autoComplete={autoComplete} maxLength={maxLength} />}
    </CampoDoForm>
  )
}

type CampoComMascaraProps = CampoProps & { mascarar: (texto: string) => string; placeholder: string }

function CampoComMascara({ mascarar, placeholder, autoComplete, ...props }: CampoComMascaraProps) {
  const [valor, setValor] = useState('')
  return (
    <CampoDoForm {...props}>
      {(atributos) => (
        <input
          {...atributos}
          value={valor}
          onChange={(evento) => setValor(mascarar(evento.target.value))}
          inputMode="numeric"
          placeholder={placeholder}
          autoComplete={autoComplete}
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

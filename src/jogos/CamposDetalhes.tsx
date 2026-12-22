import CampoDoForm from '../componentes/CampoDoForm.tsx'
import { INTENSIDADES, mascaraDeReais } from './campos.ts'
import type { PropsDosCampos } from './CamposGerais.tsx'

type CampoDePreco = 'precoAvulso' | 'precoMensal'

/** Passo 2 (Detalhes): preços só informativos (nada de cobrança), com máscara de reais, e a intensidade. */
export default function CamposDetalhes({ campos, erros, mudar, comPrecoMensal }: PropsDosCampos & { comPrecoMensal: boolean }) {
  const preco = (nome: CampoDePreco, rotulo: string, exemplo: string) => (
    <CampoDoForm rotulo={rotulo} nome={nome} erro={erros[nome]} dica="Opcional, só informativo.">
      {(atributos) => <input {...atributos} inputMode="numeric" placeholder={exemplo} value={campos[nome]} onChange={(e) => mudar({ [nome]: mascaraDeReais(e.target.value) })} />}
    </CampoDoForm>
  )
  return (
    <div className="campos-do-jogo campos-do-jogo--detalhes">
      {preco('precoAvulso', 'Preço avulso (R$)', 'Ex.: 25,00')}
      {comPrecoMensal && preco('precoMensal', 'Preço mensal (R$)', 'Ex.: 80,00')}
      <fieldset className="campo opcoes campos-do-jogo__largo">
        <legend className="campo__rotulo">Intensidade</legend>
        <div className="opcoes__lista">
          {[{ valor: '', rotulo: 'Não informar' }, ...INTENSIDADES].map((opcao) => (
            <label key={opcao.valor} className="opcao">
              <input type="radio" name="intensidade" value={opcao.valor} checked={campos.intensidade === opcao.valor} onChange={() => mudar({ intensidade: opcao.valor })} />
              <span>{opcao.rotulo}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  )
}

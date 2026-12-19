import CampoDoForm from '../componentes/CampoDoForm.tsx'
import { IDADE_MAX, IDADE_MIN, INTENSIDADES } from './campos.ts'
import type { PropsDosCampos } from './CamposGerais.tsx'

/** Passo 2 (Detalhes): preços só informativos (nada de cobrança), intensidade e a faixa de idade com dois pontos. */
export default function CamposDetalhes({ campos, erros, mudar, comPrecoMensal }: PropsDosCampos & { comPrecoMensal: boolean }) {
  const textoDaIdade = (idade: number) => (idade >= IDADE_MAX ? '60+' : String(idade))
  const qualquerIdade = campos.idadeMinima <= IDADE_MIN && campos.idadeMaxima >= IDADE_MAX
  return (
    <div className="campos-do-jogo campos-do-jogo--detalhes">
      <CampoDoForm rotulo="Preço avulso (R$)" nome="precoAvulso" erro={erros.precoAvulso} dica="Opcional, só informativo.">
        {(atributos) => <input {...atributos} inputMode="decimal" placeholder="Ex.: 25,00" value={campos.precoAvulso} onChange={(e) => mudar({ precoAvulso: e.target.value })} />}
      </CampoDoForm>
      {comPrecoMensal && (
        <CampoDoForm rotulo="Preço mensal (R$)" nome="precoMensal" erro={erros.precoMensal} dica="Opcional, só informativo.">
          {(atributos) => <input {...atributos} inputMode="decimal" placeholder="Ex.: 80,00" value={campos.precoMensal} onChange={(e) => mudar({ precoMensal: e.target.value })} />}
        </CampoDoForm>
      )}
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
      <fieldset className="campo faixa-de-idade campos-do-jogo__largo">
        <legend className="campo__rotulo">
          Idade <b>{qualquerIdade ? 'qualquer idade' : `${textoDaIdade(campos.idadeMinima)} a ${textoDaIdade(campos.idadeMaxima)} anos`}</b>
        </legend>
        <div className="faixa-de-idade__trilho" style={{ ['--de' as string]: (campos.idadeMinima - IDADE_MIN) / (IDADE_MAX - IDADE_MIN), ['--ate' as string]: (campos.idadeMaxima - IDADE_MIN) / (IDADE_MAX - IDADE_MIN) }}>
          <input type="range" aria-label="Idade mínima" min={IDADE_MIN} max={IDADE_MAX} value={campos.idadeMinima} onChange={(e) => mudar({ idadeMinima: Math.min(Number(e.target.value), campos.idadeMaxima) })} />
          <input type="range" aria-label="Idade máxima" min={IDADE_MIN} max={IDADE_MAX} value={campos.idadeMaxima} onChange={(e) => mudar({ idadeMaxima: Math.max(Number(e.target.value), campos.idadeMinima) })} />
        </div>
        <span className="campo__dica">Informativa: de 10 a 60+.</span>
      </fieldset>
    </div>
  )
}

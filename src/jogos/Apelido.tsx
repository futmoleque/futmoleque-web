import { Fragment } from 'react'

/** O apelido não tem espaços: se não couber, a linha quebra depois do "_". */
export default function Apelido({ nome }: { nome: string }) {
  return nome.split(/(?<=_)/).map((parte, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {parte}
    </Fragment>
  ))
}

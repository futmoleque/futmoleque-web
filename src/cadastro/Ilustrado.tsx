/** Miolo dos cartões dos passos 2 a 4: a ilustração (decorativa) com o rótulo "Nome · SIGLA" por cima, que dá o nome ao cartão. */
export default function Ilustrado({ imagem, rotulo, sigla }: { imagem: string; rotulo: string; sigla: string }) {
  return (
    <span className="ilustrado__figura">
      <img className="ilustrado__imagem" src={imagem} alt="" width={382} height={228} />
      <span className="ilustrado__rotulo">
        {rotulo} <span className="ilustrado__sigla">{sigla}</span>
      </span>
    </span>
  )
}

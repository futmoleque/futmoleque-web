import { useMutation } from '@tanstack/react-query'
import { api, chamar } from '../api/cliente.ts'
import { Aviso } from './Formulario.tsx'

export default function ReenviarConfirmacao({ email }: { email: string }) {
  const reenviar = useMutation({
    mutationFn: () => chamar(api.POST('/contas/reenviar-confirmacao', { body: { email } })),
  })

  if (reenviar.isSuccess) return <Aviso tipo="sucesso">Enviamos um novo link para {email}.</Aviso>
  return (
    <button type="button" className="botao botao--secundario botao--largo" disabled={reenviar.isPending} onClick={() => reenviar.mutate()}>
      Reenviar o e-mail de confirmação
    </button>
  )
}

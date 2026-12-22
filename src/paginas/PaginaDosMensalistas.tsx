import { useState } from 'react'
import { Link, useParams } from 'react-router'
import Folha from '../componentes/Folha.tsx'
import Icone from '../componentes/Icone.tsx'
import TelaCheia from '../componentes/TelaCheia.tsx'
import { useAdminsDoMensal, useMembros, type MembroDoMensal, type Mensal } from '../jogos/api.ts'
import ComMensal from '../jogos/ComMensal.tsx'
import EscolherAdmins from '../jogos/EscolherAdmins.tsx'
import ListaDeMembros from '../jogos/ListaDeMembros.tsx'
import { useGestaoDoMensal } from '../jogos/useGestaoDoMensal.ts'

/** /mensais/:id/mensalistas: quem é do mensal; para os admins, o menu ⋮ de cada um, Selecionar admins e Convidar. */
export default function PaginaDosMensalistas() {
  const { id = '' } = useParams()
  return <ComMensal id={id}>{(mensal) => <Mensalistas mensal={mensal} />}</ComMensal>
}

function Mensalistas({ mensal }: { mensal: Mensal }) {
  const admin = mensal.souAdministrador
  const [escolhendo, setEscolhendo] = useState(false)
  const membros = useMembros(mensal.id)
  const gestao = useGestaoDoMensal(mensal.id, membros.data ?? [])

  return (
    <TelaCheia
      titulo="Mensalistas"
      barra={
        admin && (
          <Link to={`/mensais/${mensal.id}/convidar`} className="botao botao--grande botao--dourado">
            Convidar mensalistas
          </Link>
        )
      }
    >
      <ListaDeMembros consulta={membros} total={Number(mensal.mensalistas)} gestao={admin ? gestao : undefined}>
        {admin && membros.data && (
          <button type="button" className="link-da-tela" onClick={() => setEscolhendo(true)}>
            Selecionar admins
            <Icone nome="avancar" />
          </button>
        )}
      </ListaDeMembros>
      {escolhendo && <AdminsDoMensal mensalId={mensal.id} membros={membros.data ?? []} aoFechar={() => setEscolhendo(false)} />}
    </TelaCheia>
  )
}

function AdminsDoMensal({ mensalId, membros, aoFechar }: { mensalId: string; membros: MembroDoMensal[]; aoFechar: () => void }) {
  const salvar = useAdminsDoMensal(mensalId)
  const candidatos = membros.map(({ id, nome, posicao, papel }) => ({ id, nome, posicao, organizador: papel === 'organizador', administrador: papel !== 'mensalista' }))
  return (
    <Folha titulo="Selecionar admins" aoFechar={aoFechar}>
      <EscolherAdmins candidatos={candidatos} salvar={salvar} ajuda="Valem para o mensal e todos os jogos dele." aoFechar={aoFechar} />
    </Folha>
  )
}

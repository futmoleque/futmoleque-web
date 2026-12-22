import { Route, Routes } from 'react-router'
import Layout from './layout/Layout.tsx'
import AvaliarJogo from './paginas/AvaliarJogo.tsx'
import Cadastro from './paginas/Cadastro.tsx'
import Notificacoes from './componentes/Notificacoes.tsx'
import CadastroAtributos from './paginas/CadastroAtributos.tsx'
import CadastroDados from './paginas/CadastroDados.tsx'
import CadastroPe from './paginas/CadastroPe.tsx'
import CadastroPosicoes from './paginas/CadastroPosicoes.tsx'
import ConfirmarEmail from './paginas/ConfirmarEmail.tsx'
import Convite from './paginas/Convite.tsx'
import { ConvidarParaOJogo, ConvidarParaOMensal } from './paginas/Convidar.tsx'
import Entrar from './paginas/Entrar.tsx'
import GuiaDeEstilo from './paginas/GuiaDeEstilo.tsx'
import Inicio from './paginas/Inicio.tsx'
import Jogos from './paginas/Jogos.tsx'
import MinhaCartinha from './paginas/MinhaCartinha.tsx'
import NaoEncontrada from './paginas/NaoEncontrada.tsx'
import { ConviteDoAvulso, DetalhesDoJogo, EditarJogo, NovoAvulso } from './paginas/PassosDoAvulso.tsx'
import PaginaDoMensal from './paginas/PaginaDoMensal.tsx'
import { ConviteDoMensal, DetalhesDoMensal, EditarMensal, NovoMensal } from './paginas/PassosDoMensal.tsx'
import PaginaDosMensalistas from './paginas/PaginaDosMensalistas.tsx'
import PaginaDoJogo from './paginas/PaginaDoJogo.tsx'
import TimesDoJogo from './paginas/TimesDoJogo.tsx'
import Perfil from './paginas/Perfil.tsx'
import RankingDoMensal from './paginas/RankingDoMensal.tsx'
import RecuperarSenha from './paginas/RecuperarSenha.tsx'
import RedefinirSenha from './paginas/RedefinirSenha.tsx'
import { AberturaDosResultados, DestaquesDaPartida, ResultadoCompleto } from './paginas/Resultados.tsx'
import RotaProtegida from './sessao/RotaProtegida.tsx'
import { useFimDaSessao } from './sessao/sessao.ts'

export default function App() {
  useFimDaSessao()
  return (
    <Notificacoes>
      <Routes>
        <Route element={<Layout />}>
          <Route index element={<Inicio />} />
          <Route path="cadastro" element={<Cadastro />} />
          <Route path="confirmar-email" element={<ConfirmarEmail />} />
          <Route path="entrar" element={<Entrar />} />
          <Route path="guia-de-estilo" element={<GuiaDeEstilo />} />
          <Route path="recuperar-senha" element={<RecuperarSenha />} />
          <Route path="redefinir-senha" element={<RedefinirSenha />} />
          <Route element={<RotaProtegida />}>
            <Route path="perfil" element={<Perfil />} />
            <Route path="cartinha" element={<MinhaCartinha />} />
            <Route path="jogos" element={<Jogos />} />
            <Route path="mensais/novo" element={<NovoMensal />} />
            <Route path="mensais/:id" element={<PaginaDoMensal />} />
            <Route path="mensais/:id/mensalistas" element={<PaginaDosMensalistas />} />
            <Route path="mensais/:id/convidar" element={<ConvidarParaOMensal />} />
            <Route path="mensais/:id/editar" element={<EditarMensal />} />
            <Route path="mensais/:id/detalhes" element={<DetalhesDoMensal />} />
            <Route path="mensais/:id/convite" element={<ConviteDoMensal />} />
            <Route path="mensais/:id/ranking" element={<RankingDoMensal />} />
            <Route path="avulsos/novo" element={<NovoAvulso />} />
            <Route path="jogos/:id/editar" element={<EditarJogo />} />
            <Route path="jogos/:id/detalhes" element={<DetalhesDoJogo />} />
            <Route path="jogos/:id/convite" element={<ConviteDoAvulso />} />
            <Route path="jogos/:id" element={<PaginaDoJogo />} />
            <Route path="jogos/:id/convidar" element={<ConvidarParaOJogo />} />
            <Route path="jogos/:id/avaliar" element={<AvaliarJogo />} />
            <Route path="jogos/:id/resultados" element={<AberturaDosResultados />} />
            <Route path="jogos/:id/resultados/destaques" element={<DestaquesDaPartida />} />
            <Route path="jogos/:id/resultados/ranking" element={<ResultadoCompleto />} />
            <Route path="jogos/:id/times" element={<TimesDoJogo />} />
            <Route path="convite/:codigo" element={<Convite />} />
            <Route path="cadastro/dados" element={<CadastroDados />} />
            <Route path="cadastro/pe" element={<CadastroPe />} />
            <Route path="cadastro/posicoes" element={<CadastroPosicoes />} />
            <Route path="cadastro/atributos" element={<CadastroAtributos />} />
          </Route>
          <Route path="*" element={<NaoEncontrada />} />
        </Route>
      </Routes>
    </Notificacoes>
  )
}

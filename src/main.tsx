import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import '@fontsource-variable/inter'
import '@fontsource-variable/montserrat'
import App from './App.tsx'
import AcordandoServidor from './componentes/AcordandoServidor.tsx'
import { recuperarEstilo } from './recuperarEstilo.ts'
import './estilos/variaveis.css'
import './estilos/global.css'
import './estilos/telas-cheias.css'
import './estilos/cartoes.css'
import './estilos/convidar.css'
import './estilos/avaliar.css'
import './estilos/resultados.css'
import './estilos/sem-conta.css'
import './estilos/times.css'
import './estilos/cartinha.css'
import './estilos/cartas-de-premio.css'
import './estilos/perfil.css'
import './estilos/home.css'
import './estilos/jogos.css'
import './estilos/jogo.css'
import './estilos/relogio.css'
import './estilos/sumula.css'
import './estilos/topo.css'
import './estilos/busca.css'

recuperarEstilo()

const consultas = new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: false } } })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={consultas}>
      <BrowserRouter>
        <App />
        <AcordandoServidor />
      </BrowserRouter>
    </QueryClientProvider>
  </StrictMode>,
)

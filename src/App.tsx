import { Route, Routes } from 'react-router'
import Layout from './layout/Layout.tsx'
import Inicio from './paginas/Inicio.tsx'
import NaoEncontrada from './paginas/NaoEncontrada.tsx'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="*" element={<NaoEncontrada />} />
      </Route>
    </Routes>
  )
}

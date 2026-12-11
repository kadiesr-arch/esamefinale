// Elenco delle pagine dell'app (indirizzo → pagina).
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import NonTrovata from './pages/NonTrovata.jsx'
import PaginaOrdine from './pages/ordine/PaginaOrdine.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Schermata d'ordine: stessa pagina, tre contesti */}
      <Route path="/tablet/:numero" element={<PaginaOrdine key="tablet" contesto="tablet" />} />
      <Route path="/tavolo/:numero" element={<PaginaOrdine key="tavolo" contesto="tavolo" />} />
      <Route path="/asporto" element={<PaginaOrdine key="asporto" contesto="asporto" />} />
      <Route path="*" element={<NonTrovata />} />
    </Routes>
  )
}

// Elenco delle pagine dell'app (indirizzo → pagina).
import { Route, Routes } from 'react-router-dom'
import Home from './pages/Home.jsx'
import NonTrovata from './pages/NonTrovata.jsx'
import PaginaOrdine from './pages/ordine/PaginaOrdine.jsx'
import AccessoPersonale from './pages/staff/AccessoPersonale.jsx'
import PaginaRuolo from './pages/staff/PaginaRuolo.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      {/* Schermata d'ordine: stessa pagina, tre contesti */}
      <Route path="/tablet/:numero" element={<PaginaOrdine key="tablet" contesto="tablet" />} />
      <Route path="/tavolo/:numero" element={<PaginaOrdine key="tavolo" contesto="tavolo" />} />
      <Route path="/asporto" element={<PaginaOrdine key="asporto" contesto="asporto" />} />
      {/* Gestionale: PIN, poi la pagina del proprio ruolo */}
      <Route path="/staff" element={<AccessoPersonale />} />
      <Route path="/staff/:ruolo" element={<PaginaRuolo />} />
      <Route path="*" element={<NonTrovata />} />
    </Routes>
  )
}

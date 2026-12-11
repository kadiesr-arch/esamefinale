// Elenco delle pagine dell'app (indirizzo → pagina).
import { Route, Routes } from 'react-router-dom'
import NonTrovata from './pages/NonTrovata.jsx'
import PaginaOrdine from './pages/ordine/PaginaOrdine.jsx'
import AccessoPersonale from './pages/staff/AccessoPersonale.jsx'
import PaginaRuolo from './pages/staff/PaginaRuolo.jsx'
import ChiSiamo from './pages/sito/ChiSiamo.jsx'
import Contatti from './pages/sito/Contatti.jsx'
import Demo from './pages/sito/Demo.jsx'
import Home from './pages/sito/Home.jsx'
import MenuPubblico from './pages/sito/MenuPubblico.jsx'

export default function App() {
  return (
    <Routes>
      {/* Sito pubblico */}
      <Route path="/" element={<Home />} />
      <Route path="/menu" element={<MenuPubblico />} />
      <Route path="/chi-siamo" element={<ChiSiamo />} />
      <Route path="/contatti" element={<Contatti />} />
      <Route path="/demo" element={<Demo />} />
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

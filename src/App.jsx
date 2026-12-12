// Elenco delle pagine dell'app (indirizzo → pagina).
// Tre parti nella stessa app, caricate solo quando servono ("code splitting"):
// chi apre il sito vetrina non scarica il codice del gestionale, e viceversa.
import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Caricamento from './components/Caricamento.jsx'
import ErroreCaricamento from './components/ErroreCaricamento.jsx'
import NonTrovata from './pages/NonTrovata.jsx'
import TitoloScheda from './components/TitoloScheda.jsx'

// Sito vetrina
const LayoutSito = lazy(() => import('./pages/sito/LayoutSito.jsx'))
const Home = lazy(() => import('./pages/sito/Home.jsx'))
const MenuSito = lazy(() => import('./pages/sito/MenuSito.jsx'))
const ChiSiamo = lazy(() => import('./pages/sito/ChiSiamo.jsx'))
const Galleria = lazy(() => import('./pages/sito/Galleria.jsx'))
const Contatti = lazy(() => import('./pages/sito/Contatti.jsx'))
const Prenota = lazy(() => import('./pages/sito/Prenota.jsx'))
// Ordini dei clienti (e-commerce)
const PaginaOrdine = lazy(() => import('./pages/ordine/PaginaOrdine.jsx'))
const StatoAsporto = lazy(() => import('./pages/ordine/StatoAsporto.jsx'))
// Gestionale del personale
const AccessoPersonale = lazy(() => import('./pages/staff/AccessoPersonale.jsx'))
const PaginaRuolo = lazy(() => import('./pages/staff/PaginaRuolo.jsx'))

export default function App() {
  return (
    <ErroreCaricamento>
      <TitoloScheda />
    <Suspense fallback={<Caricamento />}>
      <Routes>
        {/* Sito vetrina: intestazione e footer comuni */}
        <Route element={<LayoutSito />}>
          <Route path="/" element={<Home />} />
          <Route path="/menu" element={<MenuSito />} />
          <Route path="/chi-siamo" element={<ChiSiamo />} />
          <Route path="/galleria" element={<Galleria />} />
          <Route path="/contatti" element={<Contatti />} />
          <Route path="/prenota" element={<Prenota />} />
        </Route>

        {/* Ordini: stessa schermata, tre contesti */}
        <Route path="/tablet/:numero" element={<PaginaOrdine key="tablet" contesto="tablet" />} />
        <Route path="/tavolo/:numero" element={<PaginaOrdine key="tavolo" contesto="tavolo" />} />
        <Route path="/asporto" element={<PaginaOrdine key="asporto" contesto="asporto" />} />
        <Route path="/asporto/ordine/:id" element={<StatoAsporto />} />

        {/* Gestionale: PIN, poi la pagina del proprio ruolo */}
        <Route path="/staff" element={<AccessoPersonale />} />
        <Route path="/staff/:ruolo" element={<PaginaRuolo />} />

        <Route path="*" element={<NonTrovata />} />
      </Routes>
    </Suspense>
    </ErroreCaricamento>
  )
}

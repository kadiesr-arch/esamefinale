import { useEffect, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Menu as IconaMenu, ShoppingBag, X } from 'lucide-react'
import InterruttoriAccessibilita from './InterruttoriAccessibilita.jsx'
import Marchio from './Marchio.jsx'
import { VOCI_SITO } from '../config/sito.js'
import './IntestazioneSito.css'

/**
 * Barra in alto del sito vetrina: logo, voci del menu, "Ordina d'asporto" e i due interruttori.
 * Su telefono le voci stanno in un pannello che si apre con il pulsante ☰.
 */
export default function IntestazioneSito() {
  const [aperto, setAperto] = useState(false)

  // Esc chiude il pannello
  useEffect(() => {
    if (!aperto) return
    const esc = (e) => e.key === 'Escape' && setAperto(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [aperto])

  return (
    <header className={`intestazione-sito${aperto ? ' intestazione-sito--aperta' : ''}`}>
      <div className="intestazione-sito__barra">
        <Link to="/" className="intestazione-sito__marchio">
          <Marchio />
          <span>Er Forno</span>
        </Link>

        <nav className="intestazione-sito__nav" aria-label="Pagine del sito" id="nav-sito">
          <ul>
            {VOCI_SITO.map((v) => (
              <li key={v.to}>
                {/* Scegliendo una pagina il pannello si chiude */}
                <NavLink to={v.to} end={v.to === '/'} onClick={() => setAperto(false)}>
                  {v.nome}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="intestazione-sito__azioni">
          <Link to="/asporto" className="pulsante pulsante--primario intestazione-sito__ordina">
            <ShoppingBag aria-hidden="true" size={18} strokeWidth={1.8} />
            <span>Ordina</span>
          </Link>
          <InterruttoriAccessibilita />
          <button
            type="button"
            className="interruttore intestazione-sito__hamburger"
            aria-expanded={aperto}
            aria-controls="nav-sito"
            aria-label={aperto ? 'Chiudi il menu delle pagine' : 'Apri il menu delle pagine'}
            onClick={() => setAperto((a) => !a)}
          >
            {aperto ? <X aria-hidden="true" size={22} strokeWidth={1.8} /> : <IconaMenu aria-hidden="true" size={22} strokeWidth={1.8} />}
          </button>
        </div>
      </div>
    </header>
  )
}

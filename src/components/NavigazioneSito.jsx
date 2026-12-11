import { useEffect, useId, useRef, useState } from 'react'
import { NavLink } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import './NavigazioneSito.css'

const VOCI_SITO = [
  { to: '/', nome: 'Home', fine: true },
  { to: '/menu', nome: 'Menu' },
  { to: '/chi-siamo', nome: 'Chi siamo' },
  { to: '/contatti', nome: 'Contatti' },
]

/**
 * Menu di navigazione del sito pubblico.
 * - Telefono: pulsante ☰ che apre un elenco sotto l'intestazione (si chiude con Esc, con un clic fuori o scegliendo una pagina).
 * - Da tablet in su (768 px): i link stanno in fila, il pulsante sparisce.
 * La pagina in cui ti trovi è segnata con aria-current="page" (lo fa NavLink).
 */
export default function NavigazioneSito() {
  const [aperto, setAperto] = useState(false)
  const idElenco = useId()
  const rif = useRef(null)
  // Esc o clic fuori dal menu = chiudi
  useEffect(() => {
    if (!aperto) return
    function tasto(e) {
      if (e.key === 'Escape') {
        setAperto(false)
        rif.current?.querySelector('button')?.focus()
      }
    }
    function clic(e) {
      if (!rif.current?.contains(e.target)) setAperto(false)
    }
    document.addEventListener('keydown', tasto)
    document.addEventListener('pointerdown', clic)
    return () => {
      document.removeEventListener('keydown', tasto)
      document.removeEventListener('pointerdown', clic)
    }
  }, [aperto])

  return (
    <nav ref={rif} className={`nav-sito${aperto ? ' nav-sito--aperto' : ''}`} aria-label="Menu del sito">
      <button
        type="button"
        className="interruttore nav-sito__apri"
        aria-expanded={aperto}
        aria-controls={idElenco}
        aria-label={aperto ? 'Chiudi il menu del sito' : 'Apri il menu del sito'}
        onClick={() => setAperto((a) => !a)}
      >
        {aperto ? <X aria-hidden="true" size={22} strokeWidth={1.8} /> : <Menu aria-hidden="true" size={22} strokeWidth={1.8} />}
      </button>

      <ul id={idElenco} className="nav-sito__elenco">
        {VOCI_SITO.map((v) => (
          <li key={v.to}>
            <NavLink to={v.to} end={v.fine} className="nav-sito__link" onClick={() => setAperto(false)}>
              {v.nome}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}

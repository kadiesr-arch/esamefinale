import { useEffect, useRef, useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { CalendarDays, Menu as IconaMenu, ShoppingBag, X } from 'lucide-react'
import InterruttoriAccessibilita from './InterruttoriAccessibilita.jsx'
import Marchio from './Marchio.jsx'
import { VOCI_SITO } from '../config/sito.js'
import locale, { linkTelefono } from '../data/locale.js'
import './IntestazioneSito.css'

const SINISTRA = VOCI_SITO.filter((v) => ['/menu', '/chi-siamo', '/galleria'].includes(v.to))
const DESTRA = VOCI_SITO.filter((v) => ['/contatti', '/prenota', '/staff'].includes(v.to))

/**
 * Barra in alto del sito vetrina, diversa da quella del gestionale:
 * - logo al centro, voci ai lati (da computer);
 * - `sopraFoto`: sulla Home è trasparente sopra la foto grande e diventa piena scorrendo;
 * - su telefono il pulsante ☰ apre un menu a tutto schermo (finestra <dialog>: Esc chiude).
 */
export default function IntestazioneSito({ sopraFoto = false }) {
  const [scorsa, setScorsa] = useState(false)
  const [menuAperto, setMenuAperto] = useState(false)
  const rifMenu = useRef(null)

  // Dopo 40 px di scorrimento la barra diventa piena (sulla Home)
  useEffect(() => {
    if (!sopraFoto) return
    const controlla = () => setScorsa(window.scrollY > 40)
    controlla()
    window.addEventListener('scroll', controlla, { passive: true })
    return () => window.removeEventListener('scroll', controlla)
  }, [sopraFoto])

  useEffect(() => {
    const d = rifMenu.current
    if (menuAperto && !d.open) d.showModal()
    if (!menuAperto && d.open) d.close()
  }, [menuAperto])

  const trasparente = sopraFoto && !scorsa
  const chiudi = () => setMenuAperto(false)
  const voce = (v) => (
    <li key={v.to}>
      <NavLink to={v.to} onClick={chiudi}>
        {v.nome}
      </NavLink>
    </li>
  )

  return (
    <header className={`intestazione-sito${sopraFoto ? ' intestazione-sito--sopra-foto' : ''}${trasparente ? ' intestazione-sito--trasparente' : ''}`}>
      <div className="intestazione-sito__barra">
        <button
          type="button"
          className="intestazione-sito__hamburger"
          aria-haspopup="dialog"
          aria-expanded={menuAperto}
          aria-label="Apri il menu delle pagine"
          onClick={() => setMenuAperto(true)}
        >
          <IconaMenu aria-hidden="true" size={24} strokeWidth={1.6} />
        </button>

        <nav className="intestazione-sito__nav intestazione-sito__nav--sinistra" aria-label="Pagine del sito">
          <ul>{SINISTRA.map(voce)}</ul>
        </nav>

        <Link to="/" className="intestazione-sito__marchio">
          <Marchio dimensione={44} />
          <span>Er Forno</span>
          <span className="solo-sr"> (vai alla home)</span>
        </Link>

        <div className="intestazione-sito__destra">
          <nav className="intestazione-sito__nav" aria-label="Contatti e prenotazioni">
            <ul>{DESTRA.map(voce)}</ul>
          </nav>
          <Link to="/asporto" className="pulsante pulsante--primario intestazione-sito__ordina">
            <ShoppingBag aria-hidden="true" size={18} strokeWidth={1.8} />
            <span>Ordina</span>
          </Link>
          <InterruttoriAccessibilita area="sito" />
        </div>
      </div>

      {/* Menu a tutto schermo (telefono e tablet) */}
      <dialog ref={rifMenu} className="menu-schermo" aria-label="Menu delle pagine" onClose={chiudi}>
        <div className="menu-schermo__testa">
          <span className="menu-schermo__marchio">
            <Marchio dimensione={40} /> Er Forno
          </span>
          <button type="button" className="intestazione-sito__hamburger" onClick={chiudi} aria-label="Chiudi il menu">
            <X aria-hidden="true" size={26} strokeWidth={1.6} />
          </button>
        </div>
        <nav aria-label="Pagine del sito">
          <ul className="menu-schermo__voci">
            {VOCI_SITO.map((v, i) => (
              <li key={v.to} style={{ '--i': i }}>
                <NavLink to={v.to} end={v.to === '/'} onClick={chiudi}>
                  {v.nome}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
        <div className="menu-schermo__azioni">
          <Link to="/asporto" className="pulsante pulsante--primario pulsante--grande" onClick={chiudi}>
            <ShoppingBag aria-hidden="true" size={20} strokeWidth={1.8} /> Ordina d’asporto
          </Link>
          <Link to="/prenota" className="pulsante pulsante--grande" onClick={chiudi}>
            <CalendarDays aria-hidden="true" size={20} strokeWidth={1.8} /> Prenota un tavolo
          </Link>
        </div>
        <p className="menu-schermo__contatti">
          <a href={linkTelefono()}>{locale.telefono}</a> · {locale.indirizzo.quartiere}, {locale.indirizzo.citta}
        </p>
      </dialog>
    </header>
  )
}

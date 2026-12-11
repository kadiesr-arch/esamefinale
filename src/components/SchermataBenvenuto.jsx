import Intestazione from './Intestazione.jsx'
import logo from '../assets/logo/logo-er-forno.svg'
import logoScuro from '../assets/logo/logo-er-forno-scuro.svg'
import './SchermataBenvenuto.css'

/**
 * Schermata d'ingresso (login del personale, accesso al tavolo):
 * foto del Colosseo al tramonto sfocata sotto un velo rosso vino,
 * e al centro una scheda crema con logo, "Benvenuto", titolo e filetto oro.
 * La foto è già sfocata nel file (src/assets/sfondi/), così il browser non deve farlo.
 */
export default function SchermataBenvenuto({ sottotitolo, contesto, occhiello = 'Benvenuto', titolo, children }) {
  return (
    <div className="benvenuto">
      <Intestazione sottotitolo={sottotitolo} contesto={contesto} />
      <main id="contenuto" className="benvenuto__sfondo">
        <div className="benvenuto__scheda">
          <img className="benvenuto__logo logo-chiaro" src={logo} alt="Er Forno, pizzeria e trattoria a Roma" width="132" height="132" />
          <img className="benvenuto__logo logo-scuro" src={logoScuro} alt="Er Forno, pizzeria e trattoria a Roma" width="132" height="132" />
          <p className="benvenuto__occhiello">{occhiello}</p>
          <h1>{titolo}</h1>
          <Filetto />
          {children}
        </div>
        <p className="benvenuto__credito">Foto di sfondo: Pexels</p>
      </main>
    </div>
  )
}

/** Filetto decorativo oro: linea · rombo · linea. */
function Filetto() {
  return (
    <svg className="benvenuto__filetto" viewBox="0 0 160 12" width="160" height="12" aria-hidden="true">
      <line x1="0" y1="6" x2="66" y2="6" />
      <circle cx="68" cy="6" r="1.5" />
      <path d="M80 1 L86 6 L80 11 L74 6 Z" />
      <circle cx="92" cy="6" r="1.5" />
      <line x1="94" y1="6" x2="160" y2="6" />
    </svg>
  )
}

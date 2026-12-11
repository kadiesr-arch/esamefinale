import { Link } from 'react-router-dom'
import InterruttoriAccessibilita from './InterruttoriAccessibilita.jsx'
import marchio from '../assets/logo/marchio.svg'
import './Intestazione.css'

/**
 * Barra in alto comune a tutte le schermate: disco "ER" + nome, pulsanti extra e i due interruttori.
 * - `sottotitolo`: riga piccola sotto "Er Forno" (es. "Area personale").
 * - `contesto`: { icona, titolo, dettaglio } → riquadro grande accanto al logo, ben leggibile
 *   (es. icona del tavolo + "Tavolo 5" + "Giulia", oppure icona del ruolo + "Cassa").
 *   Su telefono, per fare spazio, resta il disco "ER" e sparisce la scritta "Er Forno".
 * - `linkHome`: se falso il marchio non porta al sito (es. sul tablet fisso del tavolo).
 */
export default function Intestazione({ sottotitolo, contesto, children, linkHome = true }) {
  const contenutoMarchio = (
    <>
      <img src={marchio} alt="" width="40" height="40" />
      <span className="intestazione__nomi">
        <span className="intestazione__nome">Er Forno</span>
        {sottotitolo && <span className="intestazione__sottotitolo">{sottotitolo}</span>}
      </span>
    </>
  )

  return (
    <header className={`intestazione${contesto ? ' intestazione--con-contesto' : ''}`}>
      <div className="intestazione__sinistra">
        {linkHome ? (
          <Link to="/" className="intestazione__marchio">
            {contenutoMarchio}
            <span className="solo-sr"> (vai alla home)</span>
          </Link>
        ) : (
          <div className="intestazione__marchio">{contenutoMarchio}</div>
        )}

        {contesto && (
          <p className="intestazione__contesto">
            {contesto.icona && <img src={contesto.icona} alt="" width="36" height="36" />}
            <span className="intestazione__contesto-testi">
              <strong>{contesto.titolo}</strong>
              {contesto.dettaglio && <span>{contesto.dettaglio}</span>}
            </span>
          </p>
        )}
      </div>

      <div className="intestazione__azioni">
        {children}
        <InterruttoriAccessibilita />
      </div>
    </header>
  )
}

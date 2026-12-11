import { Link } from 'react-router-dom'
import InterruttoriAccessibilita from './InterruttoriAccessibilita.jsx'
import marchio from '../assets/logo/marchio.svg'
import './Intestazione.css'

/**
 * Barra in alto comune a tutte le schermate:
 * disco "ER" + nome, sottotitolo (tavolo, ruolo…) con eventuale iconcina, eventuali pulsanti extra e i due interruttori.
 * `linkHome`: se falso il marchio non porta al sito (es. sul tablet fisso del tavolo).
 */
export default function Intestazione({ sottotitolo, icona, children, linkHome = true }) {
  const contenutoMarchio = (
    <>
      <img src={marchio} alt="" width="40" height="40" />
      <span className="intestazione__nomi">
        <span className="intestazione__nome">Er Forno</span>
        {sottotitolo && (
          <span className="intestazione__sottotitolo">
            {icona && <img src={icona} alt="" width="20" height="20" />}
            {sottotitolo}
          </span>
        )}
      </span>
    </>
  )

  return (
    <header className="intestazione">
      {linkHome ? (
        <Link to="/" className="intestazione__marchio" aria-label={`Er Forno, vai alla home${sottotitolo ? ` · ${sottotitolo}` : ''}`}>
          {contenutoMarchio}
        </Link>
      ) : (
        <div className="intestazione__marchio">{contenutoMarchio}</div>
      )}
      <div className="intestazione__azioni">
        {children}
        <InterruttoriAccessibilita />
      </div>
    </header>
  )
}

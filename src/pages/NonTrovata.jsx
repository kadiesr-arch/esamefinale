import { Link } from 'react-router-dom'
import Footer from '../components/Footer.jsx'
import Intestazione from '../components/Intestazione.jsx'
import MessaggioStato from '../components/MessaggioStato.jsx'
import './PaginaSemplice.css'

/** Pagina 404: indirizzo sbagliato o tavolo inesistente. */
export default function NonTrovata({ messaggio = 'Questo indirizzo non esiste o è stato spostato.' }) {
  return (
    <>
      <Intestazione />
      <main id="contenuto" className="pagina-semplice">
        <MessaggioStato
          tipo="errore"
          titolo="Pagina non trovata"
          titoloPagina
          azione={<Link to="/" className="pulsante pulsante--primario">Torna alla home</Link>}
        >
          {messaggio}
        </MessaggioStato>
      </main>
      <Footer />
    </>
  )
}

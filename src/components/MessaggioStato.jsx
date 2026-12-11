import { CircleAlert, Info } from 'lucide-react'
import './MessaggioStato.css'

/**
 * Messaggio per gli stati "vuoto" ed "errore" (con eventuale pulsante d'azione).
 * Gli errori usano role="alert" così il lettore di schermo li annuncia subito.
 */
export default function MessaggioStato({ tipo = 'vuoto', titolo, children, azione, titoloPagina = false }) {
  const Icona = tipo === 'errore' ? CircleAlert : Info
  return (
    <div className={`messaggio-stato messaggio-stato--${tipo}`} role={tipo === 'errore' ? 'alert' : 'status'}>
      <Icona aria-hidden="true" size={32} strokeWidth={1.5} />
      {/* titoloPagina: il messaggio è il contenuto principale (es. pagina non trovata) → titolo h1 */}
      {titoloPagina ? <h1 className="messaggio-stato__titolo">{titolo}</h1> : <p className="messaggio-stato__titolo">{titolo}</p>}
      {children && <p>{children}</p>}
      {azione}
    </div>
  )
}

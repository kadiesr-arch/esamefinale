import { useEffect, useId, useRef } from 'react'
import { X } from 'lucide-react'
import './Pannello.css'

/**
 * Finestra sopra la pagina (carrello, filtri, scheda piatto…).
 * Usa l'elemento <dialog> del browser: blocca il focus dentro la finestra,
 * si chiude con Esc e restituisce il focus al pulsante che l'ha aperta.
 * Su telefono sale dal basso; da tablet in su è centrata.
 */
export default function Pannello({ aperto, onChiudi, titolo, children, piede }) {
  const rif = useRef(null)
  const idTitolo = useId()

  useEffect(() => {
    const dialogo = rif.current
    if (!dialogo) return
    if (aperto && !dialogo.open) dialogo.showModal()
    if (!aperto && dialogo.open) dialogo.close()
  }, [aperto])

  // Clic sullo sfondo scuro fuori dalla finestra = chiudi
  function clicSfondo(evento) {
    if (evento.target === rif.current) onChiudi()
  }

  return (
    <dialog ref={rif} className="pannello" aria-labelledby={idTitolo} onClose={onChiudi} onClick={clicSfondo}>
      <div className="pannello__scatola">
        <div className="pannello__testa">
          <h2 id={idTitolo}>{titolo}</h2>
          <button type="button" className="pannello__chiudi" onClick={onChiudi} aria-label="Chiudi">
            <X aria-hidden="true" size={22} strokeWidth={1.8} />
          </button>
        </div>
        <div className="pannello__corpo">{aperto && children}</div>
        {aperto && piede && <div className="pannello__piede">{piede}</div>}
      </div>
    </dialog>
  )
}

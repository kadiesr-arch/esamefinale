import './Caricamento.css'

/** Mostrato per un attimo mentre arriva il codice di una parte dell'app. */
export default function Caricamento() {
  return (
    <div className="caricamento" role="status">
      <span className="caricamento__ruota" aria-hidden="true" />
      <span className="solo-sr">Caricamento…</span>
    </div>
  )
}

import { Delete } from 'lucide-react'
import './Tastierino.css'

const TASTI = ['1', '2', '3', '4', '5', '6', '7', '8', '9']

/**
 * Tastierino numerico grande, comodo con il dito (tasti da 64px).
 * Da computer si può usare anche la tastiera: vedi AccessoPersonale.
 */
export default function Tastierino({ onCifra, onCancella, disabilitato }) {
  return (
    <div className="tastierino" role="group" aria-label="Tastierino numerico">
      {TASTI.map((t) => (
        <button key={t} type="button" className="tastierino__tasto" onClick={() => onCifra(t)} disabled={disabilitato}>
          {t}
        </button>
      ))}
      <span aria-hidden="true" />
      <button type="button" className="tastierino__tasto" onClick={() => onCifra('0')} disabled={disabilitato}>
        0
      </button>
      <button
        type="button"
        className="tastierino__tasto tastierino__tasto--cancella"
        onClick={onCancella}
        disabled={disabilitato}
        aria-label="Cancella l'ultima cifra"
      >
        <Delete aria-hidden="true" size={26} strokeWidth={1.6} />
      </button>
    </div>
  )
}

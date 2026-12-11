import { Minus, Plus } from 'lucide-react'
import './Quantita.css'

/** Contatore − 2 + per le quantità. `nome` serve alle etichette dei pulsanti per i lettori di schermo. */
export default function Quantita({ valore, onMeno, onPiu, nome, minimo = 0 }) {
  return (
    <div className="quantita" role="group" aria-label={`Quantità di ${nome}`}>
      <button type="button" onClick={onMeno} disabled={valore <= minimo} aria-label={`Togli uno: ${nome}`}>
        <Minus aria-hidden="true" size={18} strokeWidth={2} />
      </button>
      <output aria-live="polite">{valore}</output>
      <button type="button" onClick={onPiu} aria-label={`Aggiungi uno: ${nome}`}>
        <Plus aria-hidden="true" size={18} strokeWidth={2} />
      </button>
    </div>
  )
}

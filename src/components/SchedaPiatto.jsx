import { Plus } from 'lucide-react'
import { euro } from '../utils/formato.js'
import ElencoEtichette from './ElencoEtichette.jsx'
import FotoPiatto from './FotoPiatto.jsx'
import './SchedaPiatto.css'

/**
 * Scheda di un piatto nella griglia del menu.
 * - clic sulla scheda → apre la scheda completa (allergeni, note, quantità)
 * - pulsante "+" → aggiunge subito 1 pezzo all'ordine
 * `livelloTitolo`: 2 di solito, 3 se sopra c'è già un titolo h2.
 * Senza `onAggiungi` (menu del sito pubblico) il "+" non c'è: resta solo il prezzo.
 */
export default function SchedaPiatto({ piatto, quantita, onApri, onAggiungi, livelloTitolo = 2 }) {
  const Titolo = `h${livelloTitolo}` // h3 quando la scheda sta sotto un titolo di sezione (es. Home)
  return (
    <article className="scheda-piatto">
      <FotoPiatto piatto={piatto} />
      <div className="scheda-piatto__testi">
        <span className="scheda-piatto__codice">{piatto.codice}</span>
        <Titolo className="scheda-piatto__nome">
          {/* Il pulsante "si allarga" su tutta la scheda (vedi CSS): un solo tocco apre la scheda completa */}
          <button type="button" className="scheda-piatto__apri" onClick={onApri}>
            {piatto.nome}
            <span className="solo-sr">, apri la scheda del piatto</span>
          </button>
        </Titolo>
        {piatto.descrizione && <p className="scheda-piatto__descrizione">{piatto.descrizione}</p>}
      </div>

      <ElencoEtichette etichette={piatto.etichette} className="scheda-piatto__etichette" />

      <div className="scheda-piatto__piede">
        <span className="scheda-piatto__prezzo">{euro(piatto.prezzo)}</span>
        {onAggiungi && (
          <button
            type="button"
            className="scheda-piatto__aggiungi"
            onClick={onAggiungi}
            aria-label={`Aggiungi all'ordine: ${piatto.nome}${quantita ? `, già ${quantita} nell'ordine` : ''}`}
          >
            <Plus aria-hidden="true" size={22} strokeWidth={2} />
            {quantita > 0 && (
              <span className="scheda-piatto__nel-carrello" aria-hidden="true">
                {quantita}
              </span>
            )}
          </button>
        )}
      </div>
    </article>
  )
}

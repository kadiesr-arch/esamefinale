import ElencoEtichette from './ElencoEtichette.jsx'
import FotoPiatto from './FotoPiatto.jsx'
import Pannello from './Pannello.jsx'
import { euro } from '../utils/formato.js'
import './InfoPiatto.css'

/**
 * Scheda di un piatto per il sito pubblico: foto, descrizione, etichette e allergeni.
 * Solo da leggere: niente quantità né note (quelle servono solo nella schermata d'ordine).
 */
export default function InfoPiatto({ piatto, nomiAllergeni, onChiudi, azione }) {
  return (
    <Pannello aperto={Boolean(piatto)} onChiudi={onChiudi} titolo={piatto?.nome ?? ''} piede={azione}>
      {piatto && (
        <div className="info-piatto">
          <FotoPiatto piatto={piatto} grande />
          <div className="info-piatto__testa">
            <span className="info-piatto__codice">{piatto.codice}</span>
            <span className="info-piatto__prezzo">{euro(piatto.prezzo)}</span>
          </div>
          {piatto.descrizione && <p>{piatto.descrizione}</p>}
          <ElencoEtichette etichette={piatto.etichette} className="info-piatto__etichette" />
          <section className="info-piatto__allergeni" aria-label="Allergeni">
            <h3>Allergeni</h3>
            {piatto.allergeni.length > 0 ? (
              <p>Contiene: {piatto.allergeni.map((a) => nomiAllergeni[a] ?? a).join(', ')}.</p>
            ) : (
              <p>Nessun allergene indicato.</p>
            )}
            <p className="info-piatto__avviso">Per allergie o intolleranze chiedi sempre conferma al personale.</p>
          </section>
        </div>
      )}
    </Pannello>
  )
}

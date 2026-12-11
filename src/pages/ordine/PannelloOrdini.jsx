import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import { euro } from '../../utils/formato.js'
import './Pannelli.css'

const NOMI_STATI = {
  inviata: 'Inviata',
  preparazione: 'In preparazione',
  pronta: 'Pronta',
  servita: 'Servita',
}

/** "I miei ordini": i giri d'ordine già inviati, ognuno con il suo stato. */
export default function PannelloOrdini({ aperto, onChiudi, giri }) {
  return (
    <Pannello aperto={aperto} onChiudi={onChiudi} titolo="I miei ordini">
      {giri.length === 0 ? (
        <MessaggioStato titolo="Nessun ordine inviato">Quando invii un ordine lo trovi qui, con il suo stato.</MessaggioStato>
      ) : (
        <ol className="giri">
          {giri.map((giro, i) => (
            <li key={giro.id} className="giro">
              <div className="giro__testa">
                <h3>
                  {i + 1}° ordine <span className="giro__ora">· ore {giro.ora}</span>
                </h3>
                <span className={`stato stato--${giro.stato}`}>{NOMI_STATI[giro.stato]}</span>
              </div>
              <ul className="giro__righe">
                {giro.righe.map((r) => (
                  <li key={r.chiave}>
                    <span>
                      {r.quantita} × {r.piatto.nome}
                      {r.note && <span className="riga-ordine__note"> · {r.note}</span>}
                    </span>
                    <span>{euro(r.piatto.prezzo * r.quantita)}</span>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      )}
    </Pannello>
  )
}

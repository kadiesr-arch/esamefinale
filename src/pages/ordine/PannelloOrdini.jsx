import { Link } from 'react-router-dom'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import { NOMI_STATI, statoGiro } from '../../data/ordini.js'
import { euro, ora } from '../../utils/formato.js'
import './Pannelli.css'

/** "I miei ordini": i giri d'ordine già inviati, ognuno con il suo stato (si aggiorna da solo). */
export default function PannelloOrdini({ aperto, onChiudi, giri, comande }) {
  return (
    <Pannello aperto={aperto} onChiudi={onChiudi} titolo="I miei ordini">
      {giri.length === 0 ? (
        <MessaggioStato titolo="Nessun ordine inviato">Quando invii un ordine lo trovi qui, con il suo stato.</MessaggioStato>
      ) : (
        <ol className="giri" aria-live="polite">
          {giri.map((giro, i) => {
            const stato = statoGiro(giro, comande)
            return (
              <li key={giro.id} className="giro">
                <div className="giro__testa">
                  <h3>
                    {i + 1}° ordine{' '}
                    <span className="giro__ora">
                      · ore {ora(giro.creato)}
                      {giro.cliente && ` · ${giro.cliente}`}
                    </span>
                  </h3>
                  <span className={`stato stato--${stato}`}>{NOMI_STATI[stato]}</span>
                </div>
                <ul className="giro__righe">
                  {giro.righe.map((r) => (
                    <li key={r.id}>
                      <span>
                        {r.quantita} × {r.nome}
                        {r.note && <span className="riga-ordine__note"> · {r.note}</span>}
                      </span>
                      <span>{euro(r.prezzo * r.quantita)}</span>
                    </li>
                  ))}
                </ul>
                {giro.asporto && (
                  <Link className="pulsante pulsante--largo" to={`/asporto/ordine/${giro.id}`}>
                    Ordine {giro.asporto.numero}: vedi lo stato
                  </Link>
                )}
              </li>
            )
          })}
        </ol>
      )}
    </Pannello>
  )
}

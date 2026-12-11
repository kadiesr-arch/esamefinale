import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import { euro } from '../../utils/formato.js'
import './Pannelli.css'

/** Preconto del tavolo: coperti + tutti i piatti inviati. Non è uno scontrino. */
export default function PannelloPreconto({ aperto, onChiudi, tavolo, coperto, giri, onChiediConto }) {
  // Somma per piatto di tutti i giri d'ordine
  // (gli ordini annullati dalla Sala non si pagano)
  const perPiatto = new Map()
  for (const giro of giri.filter((g) => !g.annullato)) {
    for (const r of giro.righe) {
      const prima = perPiatto.get(r.codice)
      perPiatto.set(r.codice, { codice: r.codice, nome: r.nome, prezzo: r.prezzo, quantita: (prima?.quantita ?? 0) + r.quantita })
    }
  }
  const righe = [...perPiatto.values()]
  const totaleCoperti = tavolo.coperti * coperto
  const totale = totaleCoperti + righe.reduce((s, r) => s + r.prezzo * r.quantita, 0)

  return (
    <Pannello
      aperto={aperto}
      onChiudi={onChiudi}
      titolo={`Preconto · Tavolo ${tavolo.numero}`}
      piede={
        <div className="riepilogo">
          <p className="riepilogo__totale">
            <span>Totale</span>
            <strong>{euro(totale)}</strong>
          </p>
          <button type="button" className="pulsante pulsante--primario pulsante--largo" onClick={onChiediConto}>
            Chiedi il conto
          </button>
          <p className="campo__aiuto">Il preconto non è uno scontrino: si paga in cassa.</p>
        </div>
      }
    >
      <ul className="preconto">
        <li>
          <span>
            Coperto × {tavolo.coperti} <span className="riga-ordine__note">({euro(coperto)} a persona)</span>
          </span>
          <span>{euro(totaleCoperti)}</span>
        </li>
        {righe.map((r) => (
          <li key={r.codice}>
            <span>
              {r.quantita} × {r.nome}
            </span>
            <span>{euro(r.prezzo * r.quantita)}</span>
          </li>
        ))}
      </ul>
      {righe.length === 0 && (
        <MessaggioStato titolo="Ancora nessun piatto">Qui compariranno i piatti degli ordini inviati.</MessaggioStato>
      )}
    </Pannello>
  )
}

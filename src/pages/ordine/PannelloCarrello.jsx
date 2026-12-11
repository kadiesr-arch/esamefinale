import { Trash2 } from 'lucide-react'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import Quantita from '../../components/Quantita.jsx'
import { euro } from '../../utils/formato.js'
import './Pannelli.css'

/** L'ordine in preparazione: righe con quantità e note, totale e invio. */
export default function PannelloCarrello({ aperto, onChiudi, carrello, alTavolo, onInvia }) {
  const vuoto = carrello.righe.length === 0

  return (
    <Pannello
      aperto={aperto}
      onChiudi={onChiudi}
      titolo="Il tuo ordine"
      piede={
        !vuoto && (
          <div className="riepilogo">
            <p className="riepilogo__totale">
              <span>Totale</span>
              <strong>{euro(carrello.totale)}</strong>
            </p>
            <button type="button" className="pulsante pulsante--primario pulsante--largo" onClick={onInvia}>
              {alTavolo ? 'Invia l’ordine alla sala' : 'Conferma l’ordine'}
            </button>
            {alTavolo && <p className="campo__aiuto">Il cameriere conferma l’ordine e lo manda in cucina.</p>}
          </div>
        )
      }
    >
      {vuoto ? (
        <MessaggioStato titolo="Il tuo ordine è vuoto">Scegli i piatti dal menu con il pulsante +.</MessaggioStato>
      ) : (
        <ul className="righe-ordine">
          {carrello.righe.map((r) => (
            <li key={r.chiave} className="riga-ordine">
              <div className="riga-ordine__testi">
                <span className="riga-ordine__codice">{r.piatto.codice}</span>
                <span className="riga-ordine__nome">{r.piatto.nome}</span>
                {r.note && <span className="riga-ordine__note">Nota: {r.note}</span>}
              </div>
              <span className="riga-ordine__prezzo">{euro(r.piatto.prezzo * r.quantita)}</span>
              <div className="riga-ordine__comandi">
                <Quantita
                  nome={r.piatto.nome}
                  valore={r.quantita}
                  minimo={1}
                  onMeno={() => carrello.cambiaQuantita(r.chiave, -1)}
                  onPiu={() => carrello.cambiaQuantita(r.chiave, 1)}
                />
                <button
                  type="button"
                  className="pulsante-icona"
                  onClick={() => carrello.rimuovi(r.chiave)}
                  aria-label={`Togli dall'ordine: ${r.piatto.nome}`}
                >
                  <Trash2 aria-hidden="true" size={20} strokeWidth={1.6} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Pannello>
  )
}

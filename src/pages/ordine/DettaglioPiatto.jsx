import { useState } from 'react'
import ElencoEtichette from '../../components/ElencoEtichette.jsx'
import FotoPiatto from '../../components/FotoPiatto.jsx'
import Pannello from '../../components/Pannello.jsx'
import Quantita from '../../components/Quantita.jsx'
import { euro } from '../../utils/formato.js'
import './Pannelli.css'

/** Scheda completa di un piatto: foto, allergeni, etichette, note e quantità. */
export default function DettaglioPiatto({ piatto, nomiAllergeni, onChiudi, onAggiungi }) {
  return (
    <Pannello aperto={Boolean(piatto)} onChiudi={onChiudi} titolo={piatto?.nome ?? ''}>
      {piatto && <Contenuto key={piatto.codice} piatto={piatto} nomiAllergeni={nomiAllergeni} onAggiungi={onAggiungi} />}
    </Pannello>
  )
}

function Contenuto({ piatto, nomiAllergeni, onAggiungi }) {
  const [quantita, setQuantita] = useState(1)
  const [note, setNote] = useState('')

  function conferma(evento) {
    evento.preventDefault()
    onAggiungi(piatto.codice, quantita, note)
  }

  return (
    <form className="dettaglio" onSubmit={conferma}>
      <FotoPiatto piatto={piatto} grande />

      <div className="dettaglio__testa">
        <span className="dettaglio__codice">{piatto.codice}</span>
        <span className="dettaglio__prezzo">{euro(piatto.prezzo)}</span>
      </div>
      {piatto.descrizione && <p>{piatto.descrizione}</p>}

      <ElencoEtichette etichette={piatto.etichette} className="dettaglio__etichette" />

      <section className="dettaglio__allergeni" aria-labelledby="titolo-allergeni">
        <h3 id="titolo-allergeni">Allergeni</h3>
        {piatto.allergeni.length > 0 ? (
          <p>Contiene: {piatto.allergeni.map((a) => nomiAllergeni[a] ?? a).join(', ')}.</p>
        ) : (
          <p>Nessun allergene indicato.</p>
        )}
        <p className="dettaglio__avviso">Per allergie o intolleranze chiedi sempre conferma al personale.</p>
      </section>

      <div className="campo">
        <label htmlFor="note-piatto">Note per la cucina (facoltative)</label>
        <textarea
          id="note-piatto"
          rows="2"
          maxLength="120"
          placeholder="Es. senza basilico, ben cotta…"
          value={note}
          onChange={(e) => setNote(e.target.value)}
        />
      </div>

      <div className="dettaglio__conferma">
        <Quantita
          nome={piatto.nome}
          valore={quantita}
          minimo={1}
          onMeno={() => setQuantita((q) => Math.max(1, q - 1))}
          onPiu={() => setQuantita((q) => Math.min(20, q + 1))}
        />
        <button type="submit" className="pulsante pulsante--primario dettaglio__aggiungi">
          Aggiungi · {euro(piatto.prezzo * quantita)}
        </button>
      </div>
    </form>
  )
}

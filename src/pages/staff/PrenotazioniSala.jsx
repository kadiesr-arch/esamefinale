import { useState } from 'react'
import { CalendarCheck, Phone } from 'lucide-react'
import { annullaPrenotazione, prenotazioniDiOggi, segnaArrivata } from '../../data/prenotazioni.js'
import { NUMERO_TAVOLI, tavoloAperto } from '../../data/tavoli.js'

/** Prenotazioni di oggi: "Arrivati" apre il tavolo scelto con i coperti già pronti; "Non venuti" le toglie. */
export default function PrenotazioniSala({ archivio }) {
  const lista = prenotazioniDiOggi(archivio)
  const [scelta, setScelta] = useState(null) // id della prenotazione che sta scegliendo il tavolo
  const [errore, setErrore] = useState(false)
  const liberi = Array.from({ length: NUMERO_TAVOLI }, (_, i) => i + 1).filter((n) => !tavoloAperto(archivio, n))

  function arrivata(p, tavolo) {
    const codice = segnaArrivata(p.id, tavolo, p.persone)
    setErrore(!codice)
    if (codice) setScelta(null)
  }

  return (
    <section className="sala__sezione" aria-labelledby="titolo-prenotazioni">
      <h2 id="titolo-prenotazioni">
        <CalendarCheck aria-hidden="true" size={24} strokeWidth={1.6} /> Prenotazioni di oggi <span className="sala__conta">{lista.length}</span>
      </h2>
      {errore && <p className="campo__errore" role="alert">Tavolo non aperto: riprova.</p>}
      {lista.length === 0 ? (
        <p className="sala__vuoto">Nessuna prenotazione per oggi.</p>
      ) : (
        <ul className="sala__elenco">
          {lista.map((p) => (
            <li key={p.id} className="prenotazione">
              <p>
                <strong>{p.ora} · {p.nome}</strong> · {p.persone} {p.persone === 1 ? 'persona' : 'persone'}
              </p>
              <p className="prenotazione__dettagli">
                <Phone aria-hidden="true" size={14} /> {p.telefono} · {p.codice}
                {p.note ? ` · ${p.note}` : ''}
              </p>
              {p.stato === 'arrivata' ? (
                <span className="stato stato--pronta">Arrivati · tavolo {p.tavolo}</span>
              ) : scelta === p.id ? (
                <div role="group" aria-label={`Scegli il tavolo per ${p.nome}`} className="prenotazione__tavoli">
                  {liberi.length === 0 ? (
                    <span>Nessun tavolo libero.</span>
                  ) : (
                    liberi.map((n) => (
                      <button key={n} type="button" className="pulsante" onClick={() => arrivata(p, n)}>
                        {n}
                      </button>
                    ))
                  )}
                  <button type="button" className="pulsante" onClick={() => setScelta(null)}>Indietro</button>
                </div>
              ) : (
                <div className="prenotazione__azioni">
                  <button type="button" className="pulsante pulsante--primario" onClick={() => { setErrore(false); setScelta(p.id) }}>Arrivati</button>
                  <button type="button" className="pulsante" onClick={() => annullaPrenotazione(p.id)} aria-label={`Segna ${p.nome} come non venuti`}>Non venuti</button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

import { useState } from 'react'
import { CalendarCheck, Phone } from 'lucide-react'
import { annullaPrenotazione, assegnaTavolo, prenotazioniDiOggi, segnaArrivata, tavoliPrenotati } from '../../data/prenotazioni.js'
import { NUMERO_TAVOLI, tavoloAperto } from '../../data/tavoli.js'

/**
 * Prenotazioni di oggi: "Assegna tavolo" lo riserva in anticipo (sulla mappa risulta prenotato);
 * "Arrivati" apre il tavolo (quello assegnato, se libero) con i coperti già pronti; "Non venuti" le toglie.
 */
export default function PrenotazioniSala({ archivio }) {
  const lista = prenotazioniDiOggi(archivio)
  const [scelta, setScelta] = useState(null) // { id, modo: 'assegna' | 'arrivati' } mentre si sceglie il tavolo
  const [errore, setErrore] = useState(false)
  const prenotati = tavoliPrenotati(archivio)
  const aperto = (n) => Boolean(tavoloAperto(archivio, n))
  // tavoli liberi e non riservati a un'altra prenotazione
  const liberiPer = (p) => Array.from({ length: NUMERO_TAVOLI }, (_, i) => i + 1).filter((n) => !aperto(n) && (!prenotati[n] || prenotati[n].id === p.id))

  function arrivata(p, tavolo) {
    const codice = segnaArrivata(p.id, tavolo, p.persone)
    setErrore(!codice)
    if (codice) setScelta(null)
  }

  function premiArrivati(p) {
    setErrore(false)
    if (p.tavolo && !aperto(p.tavolo)) arrivata(p, p.tavolo) // tavolo già assegnato e libero: si apre subito
    else setScelta({ id: p.id, modo: 'arrivati' })
  }

  function scegli(p, n) {
    if (scelta.modo === 'arrivati') return arrivata(p, n)
    const ok = assegnaTavolo(p.id, n)
    setErrore(!ok)
    if (ok) setScelta(null)
  }

  return (
    <section className="sala__sezione" aria-labelledby="titolo-prenotazioni">
      <h2 id="titolo-prenotazioni">
        <CalendarCheck aria-hidden="true" size={24} strokeWidth={1.6} /> Prenotazioni di oggi <span className="sala__conta">{lista.length}</span>
      </h2>
      {errore && <p className="campo__errore" role="alert">Non salvato: riprova.</p>}
      {lista.length === 0 ? (
        <p className="sala__vuoto">Nessuna prenotazione per oggi.</p>
      ) : (
        <ul className="sala__elenco">
          {lista.map((p) => {
            const liberi = scelta?.id === p.id ? liberiPer(p) : []
            return (
            <li key={p.id} className="prenotazione">
              <p>
                <strong>{p.ora} · {p.nome}</strong> · {p.persone} {p.persone === 1 ? 'persona' : 'persone'}
              </p>
              <p className="prenotazione__dettagli">
                <Phone aria-hidden="true" size={14} /> {p.telefono} · {p.codice}
                {p.note ? ` · ${p.note}` : ''}
              </p>
              {p.stato === 'attesa' && p.tavolo && (
                <p className="prenotazione__assegnato">
                  Tavolo {p.tavolo} assegnato{aperto(p.tavolo) ? ' (ora occupato)' : ''}
                </p>
              )}
              {p.stato === 'arrivata' ? (
                <span className="stato stato--pronta">Arrivati · tavolo {p.tavolo}</span>
              ) : scelta?.id === p.id ? (
                <div role="group" aria-label={`${scelta.modo === 'assegna' ? 'Assegna' : 'Scegli'} il tavolo per ${p.nome}`} className="prenotazione__tavoli">
                  {liberi.length === 0 ? (
                    <span>Nessun tavolo libero.</span>
                  ) : (
                    liberi.map((n) => (
                      <button key={n} type="button" className="pulsante" aria-label={`Tavolo ${n}`} onClick={() => scegli(p, n)}>
                        {n}
                      </button>
                    ))
                  )}
                  <button type="button" className="pulsante" onClick={() => setScelta(null)}>Indietro</button>
                </div>
              ) : (
                <div className="prenotazione__azioni">
                  <button type="button" className="pulsante pulsante--primario" onClick={() => premiArrivati(p)}>Arrivati</button>
                  <button type="button" className="pulsante" onClick={() => { setErrore(false); setScelta({ id: p.id, modo: 'assegna' }) }}>
                    {p.tavolo ? 'Cambia tavolo' : 'Assegna tavolo'}
                  </button>
                  {p.tavolo && (
                    <button type="button" className="pulsante" onClick={() => setErrore(!assegnaTavolo(p.id, null))} aria-label={`Togli il tavolo assegnato a ${p.nome}`}>Togli</button>
                  )}
                  <button type="button" className="pulsante" onClick={() => annullaPrenotazione(p.id)} aria-label={`Segna ${p.nome} come non venuti`}>Non venuti</button>
                </div>
              )}
            </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

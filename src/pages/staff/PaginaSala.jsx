import { useState } from 'react'
import { BellRing, Receipt } from 'lucide-react'
import { annullaGiro, avanzaComanda, chiudiChiamata, confermaGiro } from '../../data/ordini.js'
import { useAdesso } from '../../hooks/useAdesso.js'
import { useArchivio } from '../../hooks/useArchivio.js'
import { etichettaOrdine, minutiFa } from '../../utils/formato.js'
import MappaTavoli from './MappaTavoli.jsx'
import SchedaComanda from './SchedaComanda.jsx'
import './PaginaSala.css'

const NOMI_REPARTI = { pizza: 'Pizzeria', cucina: 'Cucina', bar: 'Bar' }

/**
 * Sala: mappa dei tavoli (apri / libera), chiamate dei tavoli,
 * ordini da confermare (poi vanno ai reparti) e piatti pronti da portare.
 */
export default function PaginaSala() {
  const archivio = useArchivio()
  const adesso = useAdesso()

  const chiamate = archivio.chiamate.filter((c) => !c.fatta)
  const daConfermare = archivio.giri.filter((g) => g.tipo === 'tavolo' && !g.confermato && !g.annullato && !g.chiuso)
  const pronte = archivio.comande.filter((c) => c.stato === 'pronta')

  return (
    <div className="sala-pagina">
      <MappaTavoli archivio={archivio} />
      <div className="sala">
        <section className="sala__sezione" aria-live="polite" aria-labelledby="titolo-chiamate">
          <h2 id="titolo-chiamate">
            Chiamate <span className="sala__conta">{chiamate.length}</span>
          </h2>
          {chiamate.length === 0 ? (
            <p className="sala__vuoto">Nessun tavolo chiama.</p>
          ) : (
            <ul className="sala__elenco">
              {chiamate.map((c) => {
                const Icona = c.tipo === 'conto' ? Receipt : BellRing
                return (
                  <li key={c.id} className={`chiamata chiamata--${c.tipo}`}>
                    <Icona aria-hidden="true" size={28} strokeWidth={1.6} />
                    <p>
                      <strong>Tavolo {c.tavolo}</strong>
                      <span>
                        {c.tipo === 'conto' ? 'chiede il conto' : 'chiama il cameriere'} · {minutiFa(c.creata, adesso)}
                      </span>
                    </p>
                    <button type="button" className="pulsante" onClick={() => chiudiChiamata(c.id)}>
                      Fatto
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="sala__sezione" aria-live="polite" aria-labelledby="titolo-confermare">
          <h2 id="titolo-confermare">
            Da confermare <span className="sala__conta">{daConfermare.length}</span>
          </h2>
          {daConfermare.length === 0 ? (
            <p className="sala__vuoto">Nessun ordine in attesa.</p>
          ) : (
            <ul className="sala__elenco">
              {daConfermare.map((g) => (
                <li key={g.id}>
                  <SchedaComanda ordine={g} adesso={adesso} nuova>
                    <BottoniConferma giro={g} />
                  </SchedaComanda>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="sala__sezione" aria-live="polite" aria-labelledby="titolo-pronte">
          <h2 id="titolo-pronte">
            Pronti da portare <span className="sala__conta">{pronte.length}</span>
          </h2>
          {pronte.length === 0 ? (
            <p className="sala__vuoto">Niente di pronto.</p>
          ) : (
            <ul className="sala__elenco">
              {pronte.map((c) => (
                <li key={c.id}>
                  <SchedaComanda ordine={c} adesso={adesso}>
                    <span className="sala__reparto">{NOMI_REPARTI[c.reparto]}</span>
                    <button type="button" className="pulsante pulsante--primario" onClick={() => avanzaComanda(c.id, 'servita')}>
                      {c.tipo === 'asporto' ? 'Consegnato' : 'Servito'}
                    </button>
                  </SchedaComanda>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  )
}

/** Conferma e invia; "Annulla" chiede una seconda conferma (non si torna indietro). */
function BottoniConferma({ giro }) {
  const [sicuro, setSicuro] = useState(false)
  if (sicuro) {
    return (
      <>
        <p className="sala__domanda">Annullare l’ordine di {etichettaOrdine(giro)}?</p>
        <button type="button" className="pulsante" onClick={() => setSicuro(false)}>
          No, tienilo
        </button>
        <button type="button" className="pulsante pulsante--pericolo" onClick={() => annullaGiro(giro.id)}>
          Sì, annulla
        </button>
      </>
    )
  }
  return (
    <>
      <button type="button" className="pulsante" onClick={() => setSicuro(true)}>
        Annulla
      </button>
      <button type="button" className="pulsante pulsante--primario" onClick={() => confermaGiro(giro.id)}>
        Conferma e invia
      </button>
    </>
  )
}

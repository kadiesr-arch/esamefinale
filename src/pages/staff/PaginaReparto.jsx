import { useEffect, useMemo, useRef, useState } from 'react'
import { Ban, Volume2, VolumeX } from 'lucide-react'
import Caricamento from '../../components/Caricamento.jsx'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import Pannello from '../../components/Pannello.jsx'
import { repartoDi } from '../../data/menu.js'
import { avanzaComanda, segnaEsaurito } from '../../data/ordini.js'
import { useAdesso } from '../../hooks/useAdesso.js'
import { useArchivio } from '../../hooks/useArchivio.js'
import { useMenu } from '../../hooks/useMenu.js'
import { useSuono } from '../../hooks/useSuono.js'
import ContiBanco from './ContiBanco.jsx'
import SchedaComanda from './SchedaComanda.jsx'
import './PaginaReparto.css'

const COLONNE = [
  { stato: 'inviata', titolo: 'Nuove', azione: 'Inizia', vuoto: 'Nessuna comanda nuova.' },
  { stato: 'preparazione', titolo: 'In preparazione', azione: 'Pronta', vuoto: 'Niente in preparazione.' },
  { stato: 'pronta', titolo: 'Pronte', vuoto: 'Niente in attesa: la Sala le porta al tavolo.' },
]

/** Schermo di un reparto (Pizzeria, Cucina, Bar): comande a colonne per stato. */
export default function PaginaReparto({ reparto }) {
  const archivio = useArchivio()
  const { fase, menu, riprova } = useMenu()
  const adesso = useAdesso()
  const { attivo: suonoAttivo, cambia: cambiaSuono, suona } = useSuono()
  const [apertoEsauriti, setApertoEsauriti] = useState(false)

  // Comande del reparto non ancora servite, le più vecchie per prime
  const comande = useMemo(
    () => archivio.comande.filter((c) => c.reparto === reparto && c.stato !== 'servita'),
    [archivio.comande, reparto],
  )

  // Suono quando arriva una comanda nuova
  const giaViste = useRef(null)
  useEffect(() => {
    const nuove = comande.filter((c) => c.stato === 'inviata').map((c) => c.id)
    if (giaViste.current && nuove.some((id) => !giaViste.current.has(id)) && suonoAttivo) suona()
    giaViste.current = new Set([...(giaViste.current ?? []), ...nuove])
  }, [comande, suonoAttivo, suona])

  if (fase === 'caricamento') return <Caricamento />
  if (fase === 'errore') {
    return (
      <MessaggioStato tipo="errore" titolo="Menu non caricato" azione={<button type="button" className="pulsante" onClick={riprova}>Riprova</button>}>
        Senza menu non si possono segnare i piatti esauriti.
      </MessaggioStato>
    )
  }

  const piattiReparto = menu.piatti.filter((p) => repartoDi(menu, p) === reparto && p.disponibile !== false)
  const numeroEsauriti = piattiReparto.filter((p) => archivio.esauriti.includes(p.codice)).length

  return (
    <div className="reparto">
      <div className="reparto__comandi">
        <button
          type="button"
          className={`pulsante${suonoAttivo ? ' pulsante--primario' : ''}`}
          aria-pressed={suonoAttivo}
          onClick={cambiaSuono}
        >
          {suonoAttivo ? <Volume2 aria-hidden="true" size={20} /> : <VolumeX aria-hidden="true" size={20} />}
          Suono nuove comande
        </button>
        <button type="button" className="pulsante" onClick={() => setApertoEsauriti(true)}>
          <Ban aria-hidden="true" size={20} />
          Piatti esauriti{numeroEsauriti > 0 && ` (${numeroEsauriti})`}
        </button>
      </div>

      {reparto === 'bar' && <ContiBanco archivio={archivio} menu={menu} adesso={adesso} />}

      <div className="reparto__colonne">
        {COLONNE.map((col) => {
          const elenco = comande.filter((c) => c.stato === col.stato)
          return (
            <section
              key={col.stato}
              className="reparto__colonna"
              aria-labelledby={`col-${col.stato}`}
              aria-live={col.stato === 'inviata' ? 'polite' : undefined}
            >
              <h2 id={`col-${col.stato}`}>
                <span className={`stato stato--${col.stato}`}>{col.titolo}</span>
                <span className="reparto__conta">{elenco.length}</span>
              </h2>
              {elenco.length === 0 ? (
                <p className="reparto__vuoto">{col.vuoto}</p>
              ) : (
                <ul className="reparto__elenco">
                  {elenco.map((c) => (
                    <li key={c.id}>
                      <SchedaComanda ordine={c} adesso={adesso} nuova={c.stato === 'inviata'}>
                        {col.azione && (
                          <button type="button" className="pulsante pulsante--primario" onClick={() => avanzaComanda(c.id)}>
                            {col.azione}
                          </button>
                        )}
                      </SchedaComanda>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )
        })}
      </div>

      <Pannello aperto={apertoEsauriti} onChiudi={() => setApertoEsauriti(false)} titolo="Piatti esauriti">
        <p className="campo__aiuto">Premi “Esaurito” sul piatto finito: sparisce subito dal menu dei clienti. Premi di nuovo quando torna disponibile.</p>
        <ul className="reparto__esauriti">
          {piattiReparto.map((p) => {
            const esaurito = archivio.esauriti.includes(p.codice)
            return (
              <li key={p.codice}>
                <span id={`esaurito-${p.codice}`}>
                  <span className="reparto__codice">{p.codice}</span> {p.nome}
                </span>
                {/* Interruttore: premuto = esaurito */}
                <button
                  type="button"
                  className={`pulsante${esaurito ? ' pulsante--primario' : ''}`}
                  aria-pressed={esaurito}
                  aria-describedby={`esaurito-${p.codice}`}
                  onClick={() => segnaEsaurito(p.codice, !esaurito)}
                >
                  <Ban aria-hidden="true" size={18} />
                  Esaurito
                </button>
              </li>
            )
          })}
        </ul>
      </Pannello>
    </div>
  )
}

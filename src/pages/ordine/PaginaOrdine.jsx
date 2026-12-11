import { useCallback, useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
import Avviso from '../../components/Avviso.jsx'
import BarraAzioni from '../../components/BarraAzioni.jsx'
import BarraCategorie from '../../components/BarraCategorie.jsx'
import Footer from '../../components/Footer.jsx'
import Intestazione from '../../components/Intestazione.jsx'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import SchedaPiatto from '../../components/SchedaPiatto.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import { COPERTI_DEMO, NUMERO_TAVOLI } from '../../data/demo.js'
import { piattiDisponibili } from '../../data/menu.js'
import { useCarrello } from '../../hooks/useCarrello.js'
import { useMenu } from '../../hooks/useMenu.js'
import NonTrovata from '../NonTrovata.jsx'
import AccessoTavolo from './AccessoTavolo.jsx'
import DettaglioPiatto from './DettaglioPiatto.jsx'
import PannelloCarrello from './PannelloCarrello.jsx'
import PannelloFiltri from './PannelloFiltri.jsx'
import PannelloLingua from './PannelloLingua.jsx'
import PannelloOrdini from './PannelloOrdini.jsx'
import PannelloPreconto from './PannelloPreconto.jsx'
import { FILTRI_VUOTI, contaFiltri, passaFiltri } from './filtri.js'
import './PaginaOrdine.css'

/**
 * Schermata d'ordine unica, che si adatta al contesto:
 * - 'tablet'  → tablet fisso del tavolo (/tablet/5): si ordina subito
 * - 'tavolo'  → QR sul telefono (/tavolo/5): prima codice e nome
 * - 'asporto' → dal sito (/asporto): niente coperto, cameriere e preconto
 */
export default function PaginaOrdine({ contesto }) {
  const { numero } = useParams()
  const alTavolo = contesto !== 'asporto'
  const numeroTavolo = Number(numero)
  const tavoloValido = !alTavolo || (Number.isInteger(numeroTavolo) && numeroTavolo >= 1 && numeroTavolo <= NUMERO_TAVOLI)

  // Nome del cliente agganciato con il QR (nel mockup resta solo in questa pagina)
  const [cliente, setCliente] = useState(null)

  if (!tavoloValido) {
    return <NonTrovata messaggio={`Il tavolo ${numero} non esiste. I tavoli vanno da 1 a ${NUMERO_TAVOLI}.`} />
  }
  if (contesto === 'tavolo' && !cliente) {
    return <AccessoTavolo numero={numeroTavolo} onEntra={setCliente} />
  }

  return <Ordine contesto={contesto} tavolo={alTavolo ? { numero: numeroTavolo, coperti: COPERTI_DEMO } : null} cliente={cliente} />
}

function Ordine({ contesto, tavolo, cliente }) {
  const alTavolo = Boolean(tavolo)
  const { fase, menu, riprova } = useMenu()
  const carrello = useCarrello(menu)

  const [categoria, setCategoria] = useState('pizze')
  const [filtri, setFiltri] = useState(FILTRI_VUOTI)
  const [pannello, setPannello] = useState(null) // quale finestra è aperta
  const [piattoAperto, setPiattoAperto] = useState(null)
  const [giri, setGiri] = useState([]) // ordini già inviati (finti)
  const [avviso, setAvviso] = useState(null)

  const mostraAvviso = useCallback((testo) => setAvviso({ id: Date.now(), testo }), [])
  const chiudiAvviso = useCallback(() => setAvviso(null), [])
  const chiudiPannello = useCallback(() => setPannello(null), [])

  // Piatti visibili con i filtri attivi, e quanti per categoria
  const visibili = useMemo(
    () => (menu ? piattiDisponibili(menu).filter((p) => passaFiltri(p, filtri)) : []),
    [menu, filtri],
  )
  const conteggi = useMemo(() => {
    const c = {}
    for (const p of visibili) c[p.categoria] = (c[p.categoria] ?? 0) + 1
    return c
  }, [visibili])
  const piattiCategoria = visibili.filter((p) => p.categoria === categoria)
  const infoCategoria = menu?.categorie.find((c) => c.id === categoria)

  function scegliCategoria(id) {
    setCategoria(id)
    window.scrollTo({ top: 0 }) // si riparte dall'inizio della nuova categoria
  }

  function aggiungi(codice, quantita = 1, note = '') {
    carrello.aggiungi(codice, quantita, note)
    const piatto = menu.piatti.find((p) => p.codice === codice)
    mostraAvviso(`${quantita} × ${piatto.nome} nell’ordine`)
  }

  function inviaOrdine() {
    const ora = new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
    setGiri((g) => [...g, { id: Date.now(), ora, stato: 'inviata', righe: carrello.righe }])
    carrello.svuota()
    setPannello(null)
    mostraAvviso(alTavolo ? 'Ordine inviato: il cameriere lo conferma a breve' : 'Ordine ricevuto, grazie!')
  }

  function azione(id) {
    if (id === 'cameriere') {
      mostraAvviso('Il cameriere sta arrivando')
      return
    }
    setPannello(id)
  }

  // Riquadro accanto al logo: tavolo (con il nome di chi ha usato il QR) oppure asporto
  const contestoIntestazione = alTavolo
    ? { icona: ICONE_ORDINE.tavolo, titolo: `Tavolo ${tavolo.numero}`, dettaglio: cliente ?? `${tavolo.coperti} coperti` }
    : { icona: ICONE_ORDINE.asporto, titolo: 'Asporto' }

  return (
    <div className="ordine">
      <a className="salta-contenuto" href="#contenuto">Salta al menu</a>
      <Intestazione contesto={contestoIntestazione} linkHome={contesto !== 'tablet'}>
        <button type="button" className="interruttore" onClick={() => setPannello('lingua')} aria-label="IT: lingua italiana, cambia lingua">
          <span className="pulsante-lingua" aria-hidden="true">IT</span>
        </button>
      </Intestazione>

      {fase === 'caricamento' && <Scheletro />}

      {fase === 'errore' && (
        <main id="contenuto" className="ordine__messaggio">
          <MessaggioStato
            tipo="errore"
            titolo="Non riusciamo a caricare il menu"
            azione={<button type="button" className="pulsante pulsante--primario" onClick={riprova}>Riprova</button>}
          >
            Controlla la connessione e riprova. Se il problema resta, chiama il cameriere.
          </MessaggioStato>
        </main>
      )}

      {fase === 'pronto' && (
        <div className="ordine__corpo">
          <BarraCategorie categorie={menu.categorie} attiva={categoria} onScegli={scegliCategoria} conteggi={conteggi} />

          <main id="contenuto" className="ordine__menu" tabIndex={-1}>
            <div className="ordine__titolo">
              <h1>{infoCategoria?.nome}</h1>
              {infoCategoria?.descrizione && <p>{infoCategoria.descrizione}</p>}
            </div>

            {piattiCategoria.length === 0 ? (
              <MessaggioStato
                titolo="Nessun piatto con questi filtri"
                azione={<button type="button" className="pulsante" onClick={() => setFiltri(FILTRI_VUOTI)}>Togli i filtri</button>}
              >
                Prova a togliere qualche filtro o scegli un’altra categoria.
              </MessaggioStato>
            ) : (
              <ul className="griglia-piatti">
                {piattiCategoria.map((p) => (
                  <li key={p.codice}>
                    <SchedaPiatto
                      piatto={p}
                      quantita={carrello.quantitaDi(p.codice)}
                      onApri={() => setPiattoAperto(p)}
                      onAggiungi={() => aggiungi(p.codice)}
                    />
                  </li>
                ))}
              </ul>
            )}
          </main>
        </div>
      )}

      {fase === 'pronto' && <Footer />}

      <BarraAzioni
        alTavolo={alTavolo}
        tavolo={tavolo}
        filtriAttivi={contaFiltri(filtri)}
        pezzi={carrello.pezzi}
        totale={carrello.totale}
        onAzione={azione}
      />

      <Avviso messaggio={avviso} onFine={chiudiAvviso} />

      {menu && (
        <>
          <DettaglioPiatto
            piatto={piattoAperto}
            nomiAllergeni={menu.allergeni}
            onChiudi={() => setPiattoAperto(null)}
            onAggiungi={(codice, quantita, note) => {
              aggiungi(codice, quantita, note)
              setPiattoAperto(null)
            }}
          />
          <PannelloFiltri
            aperto={pannello === 'filtri'}
            onChiudi={chiudiPannello}
            menu={menu}
            filtri={filtri}
            onCambia={setFiltri}
            risultati={piattiCategoria.length}
          />
          <PannelloCarrello
            aperto={pannello === 'carrello'}
            onChiudi={chiudiPannello}
            carrello={carrello}
            alTavolo={alTavolo}
            onInvia={inviaOrdine}
          />
          <PannelloOrdini aperto={pannello === 'ordini'} onChiudi={chiudiPannello} giri={giri} />
          {alTavolo && (
            <PannelloPreconto
              aperto={pannello === 'preconto'}
              onChiudi={chiudiPannello}
              tavolo={tavolo}
              coperto={menu.coperto}
              giri={giri}
              onChiediConto={() => {
                setPannello(null)
                mostraAvviso('Conto richiesto: il cameriere arriva al tavolo')
              }}
            />
          )}
        </>
      )}
      <PannelloLingua aperto={pannello === 'lingua'} onChiudi={chiudiPannello} />
    </div>
  )
}

/** Schede grigie mentre il menu si carica. */
function Scheletro() {
  return (
    <div className="ordine__corpo" aria-busy="true">
      <p className="solo-sr" role="status">Caricamento del menu…</p>
      <div className="scheletro-categorie" aria-hidden="true" />
      <div className="ordine__menu" aria-hidden="true">
        <div className="scheletro scheletro--titolo" />
        <ul className="griglia-piatti">
          {Array.from({ length: 6 }, (_, i) => (
            <li key={i} className="scheletro scheletro--scheda" />
          ))}
        </ul>
      </div>
    </div>
  )
}

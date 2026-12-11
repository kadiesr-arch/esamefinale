import { useCallback, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import Avviso from '../../components/Avviso.jsx'
import BarraAzioni from '../../components/BarraAzioni.jsx'
import BarraCategorie from '../../components/BarraCategorie.jsx'
import Footer from '../../components/Footer.jsx'
import Intestazione from '../../components/Intestazione.jsx'
import MessaggioStato from '../../components/MessaggioStato.jsx'
import SchedaPiatto from '../../components/SchedaPiatto.jsx'
import { ICONE_ORDINE } from '../../config/icone.js'
import { nuovoId } from '../../data/archivio.js'
import { piattiDisponibili, repartoDi } from '../../data/menu.js'
import { chiamaSala, giriDelTavolo, inviaGiro } from '../../data/ordini.js'
import { leggiSessione, scriviSessione } from '../../data/sessione.js'
import { NUMERO_TAVOLI, tavoloAperto } from '../../data/tavoli.js'
import { useArchivio } from '../../hooks/useArchivio.js'
import { useCarrello } from '../../hooks/useCarrello.js'
import { useMenu } from '../../hooks/useMenu.js'
import NonTrovata from '../NonTrovata.jsx'
import AccessoTavolo from './AccessoTavolo.jsx'
import DettaglioPiatto from './DettaglioPiatto.jsx'
import PannelloAsporto from './PannelloAsporto.jsx'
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

  const archivio = useArchivio()
  const aperto = alTavolo ? tavoloAperto(archivio, numeroTavolo) : null

  // Cliente agganciato con il QR (nome + apertura del tavolo): resta nella scheda anche ricaricando.
  // Se la Sala libera e riapre il tavolo, l'apertura cambia e bisogna rimettere il codice nuovo.
  const chiaveCliente = `erforno:cliente:${numero}`
  const [agganciato, setAgganciato] = useState(() => (contesto === 'tavolo' ? leggiAggancio(chiaveCliente) : null))
  const cliente = contesto === 'tavolo' && aperto && agganciato?.apertura === aperto.id ? agganciato.nome : null

  function entra(nome) {
    const nuovo = { nome, apertura: aperto.id }
    scriviSessione(chiaveCliente, JSON.stringify(nuovo))
    setAgganciato(nuovo)
  }

  if (!tavoloValido) {
    return <NonTrovata messaggio={`Il tavolo ${numero} non esiste. I tavoli vanno da 1 a ${NUMERO_TAVOLI}.`} />
  }
  if (contesto === 'tavolo' && !cliente) {
    return <AccessoTavolo numero={numeroTavolo} tavolo={aperto} onEntra={entra} />
  }

  const tavolo = alTavolo
    ? { numero: numeroTavolo, aperto: Boolean(aperto), apertura: aperto?.id ?? null, coperti: aperto?.coperti ?? 0 }
    : null
  // key: a ogni nuova apertura del tavolo la schermata riparte da zero (carrello compreso)
  return <Ordine key={tavolo?.apertura ?? 'nessuna'} contesto={contesto} tavolo={tavolo} cliente={cliente} />
}

/** Legge il cliente agganciato salvato nella scheda (null se manca o è rovinato). */
function leggiAggancio(chiave) {
  try {
    const dati = JSON.parse(leggiSessione(chiave))
    return dati?.nome && dati?.apertura ? dati : null
  } catch {
    return null
  }
}

function Ordine({ contesto, tavolo, cliente }) {
  const alTavolo = Boolean(tavolo)
  // Tablet di un tavolo non ancora aperto dalla Sala: il menu si guarda ma non si ordina
  const bloccato = alTavolo && !tavolo.aperto
  const { fase, menu, riprova } = useMenu()
  const archivio = useArchivio()
  const vaiA = useNavigate()
  // Il carrello del tavolo vale per un'apertura sola: i nuovi clienti partono da vuoto
  const carrello = useCarrello(menu, alTavolo ? `tavolo-${tavolo.numero}-${tavolo.apertura ?? 'chiuso'}` : 'asporto')
  // Chi ordina d'asporto da questa scheda: serve a ritrovare i suoi ordini
  const [sessioneAsporto] = useState(() => {
    const salvata = leggiSessione('erforno:asporto')
    if (salvata) return salvata
    const nuova = nuovoId()
    scriviSessione('erforno:asporto', nuova)
    return nuova
  })

  const [categoria, setCategoria] = useState('pizze')
  const [filtri, setFiltri] = useState(FILTRI_VUOTI)
  const [pannello, setPannello] = useState(null) // quale finestra è aperta
  const [piattoAperto, setPiattoAperto] = useState(null)
  const [avviso, setAvviso] = useState(null)

  const mostraAvviso = useCallback((testo) => setAvviso({ id: Date.now(), testo }), [])
  const chiudiAvviso = useCallback(() => setAvviso(null), [])
  const chiudiPannello = useCallback(() => setPannello(null), [])

  // Piatti visibili con i filtri attivi, e quanti per categoria
  const visibili = useMemo(
    () => (menu ? piattiDisponibili(menu, archivio.esauriti).filter((p) => passaFiltri(p, filtri)) : []),
    [menu, archivio.esauriti, filtri],
  )

  // Ordini già inviati: tutti quelli del tavolo, oppure quelli d'asporto di questa scheda
  const giri = alTavolo
    ? giriDelTavolo(archivio, tavolo.numero)
    : archivio.giri.filter((g) => g.tipo === 'asporto' && g.sessione === sessioneAsporto && !g.chiuso)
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
    if (bloccato) {
      mostraAvviso('Tavolo non ancora aperto: chiedi al personale')
      return
    }
    carrello.aggiungi(codice, quantita, note)
    const piatto = menu.piatti.find((p) => p.codice === codice)
    mostraAvviso(`${quantita} × ${piatto.nome} nell’ordine`)
  }

  /** Invia il carrello. Per l'asporto `datiAsporto` arriva dal modulo di ritiro. Restituisce true se è partito. */
  function inviaOrdine(datiAsporto = null) {
    if (bloccato) {
      mostraAvviso('Tavolo non ancora aperto: chiedi al personale')
      return false
    }
    // L'asporto prima chiede nome, telefono, orario e pagamento
    if (!alTavolo && !datiAsporto) {
      setPannello('asporto')
      return false
    }
    // Un piatto può essere finito mentre il cliente sceglieva
    const finiti = carrello.righe.filter((r) => archivio.esauriti.includes(r.codice) || r.piatto.disponibile === false)
    if (finiti.length > 0) {
      mostraAvviso(`${finiti[0].piatto.nome} è appena finito: toglilo dall’ordine`)
      setPannello('carrello')
      return false
    }
    const inviato = inviaGiro({
      tipo: alTavolo ? 'tavolo' : 'asporto',
      tavolo: alTavolo ? tavolo.numero : null,
      cliente: alTavolo ? cliente : datiAsporto.nome,
      sessione: alTavolo ? null : sessioneAsporto,
      asporto: alTavolo
        ? null
        : { telefono: datiAsporto.telefono, email: datiAsporto.email, ritiro: datiAsporto.ritiro, pagamento: datiAsporto.pagamento, pagato: datiAsporto.pagato },
      righe: carrello.righe.map((r) => ({
        codice: r.codice,
        nome: r.piatto.nome,
        prezzo: r.piatto.prezzo,
        quantita: r.quantita,
        note: r.note,
        reparto: repartoDi(menu, r.piatto),
      })),
    })
    if (!inviato) {
      mostraAvviso(alTavolo && !tavoloAperto(archivio, tavolo.numero)
        ? 'Il tavolo è stato chiuso: chiedi al personale'
        : alTavolo ? 'Ordine non inviato: riprova o chiama il cameriere' : 'Ordine non inviato: riprova')
      return false
    }
    carrello.svuota()
    setPannello(null)
    if (alTavolo) mostraAvviso('Ordine inviato: il cameriere lo conferma a breve')
    else vaiA(`/asporto/ordine/${inviato}`) // pagina con numero, orario e stato in diretta
    return true
  }

  function azione(id) {
    if (bloccato && id === 'preconto') {
      mostraAvviso('Tavolo non ancora aperto: niente preconto')
      return
    }
    if (id === 'cameriere') {
      chiamaSala(tavolo.numero, 'cameriere')
      mostraAvviso('Il cameriere sta arrivando')
      return
    }
    setPannello(id)
  }

  // Riquadro accanto al logo: tavolo (con il nome di chi ha usato il QR) oppure asporto
  const contestoIntestazione = alTavolo
    ? { icona: ICONE_ORDINE.tavolo, titolo: `Tavolo ${tavolo.numero}`, dettaglio: cliente ?? (tavolo.aperto ? `${tavolo.coperti} coperti` : 'Non aperto') }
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
            {bloccato && (
              <p className="ordine__bloccato" role="status">
                <strong>Tavolo non ancora aperto.</strong> Puoi guardare il menu: per ordinare chiedi al personale di aprire il tavolo.
              </p>
            )}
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
            onInvia={() => inviaOrdine()}
          />
          {!alTavolo && (
            <PannelloAsporto aperto={pannello === 'asporto'} onChiudi={chiudiPannello} totale={carrello.totale} onConferma={inviaOrdine} />
          )}
          <PannelloOrdini aperto={pannello === 'ordini'} onChiudi={chiudiPannello} giri={giri} comande={archivio.comande} />
          {alTavolo && tavolo.aperto && (
            <PannelloPreconto
              aperto={pannello === 'preconto'}
              onChiudi={chiudiPannello}
              tavolo={tavolo}
              coperto={menu.coperto}
              giri={giri}
              onChiediConto={() => {
                chiamaSala(tavolo.numero, 'conto')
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

// Regole degli ordini: giri d'ordine dei clienti, comande dei reparti,
// chiamate alla Sala e piatti esauriti. Lavora sull'archivio condiviso.
//
// Flusso:
//  - Tavolo: il cliente invia un "giro" → la Sala lo conferma → diventa una
//    comanda per ogni reparto (pizza, cucina, bar).
//  - Asporto: il giro va subito ai reparti.
//  - Comanda: Inviata → In preparazione → Pronta → Servita.
import { aggiornaArchivio, leggiArchivio, nuovoId } from './archivio.js'

export const STATI_COMANDA = ['inviata', 'preparazione', 'pronta', 'servita']

export const NOMI_STATI = {
  attesa: 'Da confermare',
  inviata: 'Inviata',
  preparazione: 'In preparazione',
  pronta: 'Pronta',
  servita: 'Servita',
  annullato: 'Annullato',
}

/** Divide le righe di un giro per reparto e crea le comande. */
function creaComande(giro) {
  const perReparto = new Map()
  for (const r of giro.righe) {
    if (!perReparto.has(r.reparto)) perReparto.set(r.reparto, [])
    perReparto.get(r.reparto).push(r)
  }
  return [...perReparto].map(([reparto, righe]) => ({
    id: nuovoId(),
    giroId: giro.id,
    reparto,
    tipo: giro.tipo,
    tavolo: giro.tavolo,
    cliente: giro.cliente,
    numero: giro.asporto?.numero ?? null,
    ritiro: giro.asporto?.ritiro ?? null,
    pagato: giro.asporto?.pagato ?? null,
    creata: new Date().toISOString(),
    stato: 'inviata',
    righe,
  }))
}

/**
 * Il cliente invia un giro d'ordine.
 * `righe`: [{ codice, nome, prezzo, quantita, note, reparto }]
 * Restituisce l'id del giro, oppure null se non è stato possibile salvarlo
 * (anche se il tavolo nel frattempo è stato liberato).
 */
export function inviaGiro({ tipo, tavolo = null, cliente = null, sessione = null, asporto = null, righe }) {
  const archivio = leggiArchivio()
  const apertura = tipo === 'tavolo' ? archivio.tavoli[tavolo] : null
  if (tipo === 'tavolo' && !apertura) return null
  const giro = {
    id: nuovoId(),
    tipo,
    tavolo,
    cliente,
    sessione,
    apertura: apertura?.id ?? null, // a quale apertura del tavolo appartiene
    creato: new Date().toISOString(),
    confermato: tipo === 'asporto', // l'asporto non passa dalla Sala
    annullato: false,
    chiuso: false, // vero quando la Sala libera il tavolo (poi: quando la Cassa chiude il conto)
    // Solo asporto: { numero: 'A-012', telefono, email, ritiro (data ISO), pagamento: 'online' | 'ritiro', pagato }
    asporto: tipo === 'asporto' ? { ...asporto, numero: numeroAsporto(archivio) } : null,
    righe: righe.map((r) => ({ ...r, id: nuovoId() })),
  }
  const salvato = aggiornaArchivio((a) => ({
    ...a,
    giri: [...a.giri, giro],
    comande: giro.confermato ? [...a.comande, ...creaComande(giro)] : a.comande,
  }))
  return salvato ? giro.id : null
}

/** Prossimo numero d'asporto della giornata: A-001, A-002… (riparte ogni giorno). */
function numeroAsporto(archivio) {
  const oggi = new Date().toDateString()
  const diOggi = archivio.giri.filter((g) => g.tipo === 'asporto' && new Date(g.creato).toDateString() === oggi)
  return `A-${String(diOggi.length + 1).padStart(3, '0')}`
}

/** Stato di un ordine d'asporto visto dal cliente. */
export const NOMI_STATI_ASPORTO = {
  inviata: 'Ricevuto',
  preparazione: 'In preparazione',
  pronta: 'Pronto da ritirare',
  servita: 'Ritirato',
  annullato: 'Annullato',
}

/** Un giro qualsiasi dal suo id (null se non c'è). */
export function trovaGiro(archivio, id) {
  return archivio.giri.find((g) => g.id === id) ?? null
}

/** La Sala conferma un giro: parte una comanda per ogni reparto. */
export function confermaGiro(id) {
  aggiornaArchivio((a) => {
    const giro = a.giri.find((g) => g.id === id)
    if (!giro || giro.confermato || giro.annullato || giro.chiuso) return a
    const confermato = { ...giro, confermato: true }
    return {
      ...a,
      giri: a.giri.map((g) => (g.id === id ? confermato : g)),
      comande: [...a.comande, ...creaComande(confermato)],
    }
  })
}

/** La Sala annulla un giro non ancora confermato (es. ordine sbagliato). */
export function annullaGiro(id) {
  aggiornaArchivio((a) => ({
    ...a,
    giri: a.giri.map((g) => (g.id === id && !g.confermato ? { ...g, annullato: true } : g)),
  }))
}

/** Porta una comanda allo stato successivo (o a quello indicato). */
export function avanzaComanda(id, stato) {
  aggiornaArchivio((a) => ({
    ...a,
    comande: a.comande.map((c) => {
      if (c.id !== id) return c
      const prossimo = stato ?? STATI_COMANDA[STATI_COMANDA.indexOf(c.stato) + 1] ?? c.stato
      return { ...c, stato: prossimo, [`ora_${prossimo}`]: new Date().toISOString() }
    }),
  }))
}

/** Stato di un giro visto dal cliente: il più "indietro" tra le sue comande. */
export function statoGiro(giro, comande) {
  if (giro.annullato) return 'annullato'
  if (!giro.confermato) return 'attesa'
  const sue = comande.filter((c) => c.giroId === giro.id)
  if (sue.length === 0) return 'inviata'
  const indice = Math.min(...sue.map((c) => STATI_COMANDA.indexOf(c.stato)))
  return STATI_COMANDA[indice]
}

/** Giri ancora aperti di un tavolo (quelli del conto in corso). */
export function giriDelTavolo(archivio, tavolo) {
  return archivio.giri.filter((g) => g.tipo === 'tavolo' && g.tavolo === tavolo && !g.chiuso)
}

/** Il cliente chiama la Sala: tipo 'cameriere' oppure 'conto'. Niente doppioni. */
export function chiamaSala(tavolo, tipo) {
  aggiornaArchivio((a) => {
    const gia = a.chiamate.some((c) => c.tavolo === tavolo && c.tipo === tipo && !c.fatta)
    if (gia) return a
    const chiamata = { id: nuovoId(), tavolo, tipo, creata: new Date().toISOString(), fatta: false }
    return { ...a, chiamate: [...a.chiamate, chiamata] }
  })
}

/** La Sala segna la chiamata come gestita. */
export function chiudiChiamata(id) {
  aggiornaArchivio((a) => ({
    ...a,
    chiamate: a.chiamate.map((c) => (c.id === id ? { ...c, fatta: true } : c)),
  }))
}

/** Un reparto segna un piatto come esaurito (sparisce dal menu dei clienti) o di nuovo disponibile. */
export function segnaEsaurito(codice, esaurito) {
  aggiornaArchivio((a) => ({
    ...a,
    esauriti: esaurito ? [...new Set([...a.esauriti, codice])] : a.esauriti.filter((c) => c !== codice),
  }))
}

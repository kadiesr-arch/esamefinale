// Prenotazioni del sito: il cliente prenota da /prenota, la Sala le vede (solo quelle di oggi)
// e segna "Arrivati" (apre il tavolo) oppure "Non venuti / annulla".
// Stati: 'attesa' → 'arrivata' | 'annullata'. In attesa la Sala può assegnare il tavolo in anticipo (`tavolo`). Lavora sull'archivio condiviso.
import { aggiornaArchivio, nuovoId } from './archivio.js'
import { apriTavolo } from './tavoli.js'
import { minuti } from '../utils/orari.js'
import locale from './locale.json'

/** Salva una prenotazione del sito. `dati`: { nome, telefono, email, persone, data 'AAAA-MM-GG', ora 'HH:MM', note }. Restituisce il codice (null se non salvata). */
export function inviaPrenotazione(dati) {
  const codice = `P-${Math.floor(1000 + Math.random() * 9000)}`
  const p = { id: nuovoId(), codice, stato: 'attesa', creata: new Date().toISOString(), ...dati, persone: Number(dati.persone) }
  const { postiPrenotabili, durataTavoloMinuti } = locale.prenotazioni
  let pieno = false
  const salvata = aggiornaArchivio((a) => {
    // ricontrollo dei posti al salvataggio (un'altra scheda può aver prenotato nel frattempo)
    pieno = postiLiberi(a, p.data, p.ora, postiPrenotabili, durataTavoloMinuti) < p.persone
    return pieno ? a : { ...a, prenotazioni: [...a.prenotazioni, p] }
  })
  return salvata && !pieno ? codice : null
}

/** Prenotazioni di oggi ancora valide (in attesa o arrivate), per orario. */
export function prenotazioniDiOggi(archivio, adesso = new Date()) {
  const d = adesso
  const oggi = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  return archivio.prenotazioni.filter((p) => p.data === oggi && p.stato !== 'annullata').sort((a, b) => a.ora.localeCompare(b.ora))
}

/** La Sala assegna in anticipo un tavolo alla prenotazione (null = toglie l'assegnazione). */
export function assegnaTavolo(id, numeroTavolo) {
  return aggiornaArchivio((a) => ({ ...a, prenotazioni: a.prenotazioni.map((p) => (p.id === id ? { ...p, tavolo: numeroTavolo } : p)) }))
}

/** Tavoli prenotati oggi (prenotazioni in attesa con tavolo assegnato): { [numero]: prenotazione }, la prima per orario. */
export function tavoliPrenotati(archivio, adesso = new Date()) {
  const mappa = {}
  for (const p of prenotazioniDiOggi(archivio, adesso)) {
    if (p.stato === 'attesa' && p.tavolo && !mappa[p.tavolo]) mappa[p.tavolo] = p
  }
  return mappa
}

/** La Sala annulla (o segna "non venuti"). */
export function annullaPrenotazione(id) {
  cambia(id, { stato: 'annullata' })
}

/** Arrivati: apre il tavolo scelto con i coperti della prenotazione. Restituisce il codice del tavolo (null se non riesce). */
export function segnaArrivata(id, numeroTavolo, persone) {
  const codice = apriTavolo(numeroTavolo, persone)
  if (codice) cambia(id, { stato: 'arrivata', tavolo: numeroTavolo })
  return codice
}

function cambia(id, modifica) {
  aggiornaArchivio((a) => ({ ...a, prenotazioni: a.prenotazioni.map((p) => (p.id === id ? { ...p, ...modifica } : p)) }))
}

/**
 * Controllo posti: quanti posti restano liberi il giorno `data` ('AAAA-MM-GG') all'ora `ora` ('HH:MM').
 * Un tavolo resta occupato `durata` minuti: contano le prenotazioni (non annullate) che si sovrappongono.
 */
export function postiLiberi(archivio, data, ora, posti, durata) {
  const m = minuti(ora)
  const occupati = archivio.prenotazioni
    .filter((p) => p.data === data && p.stato !== 'annullata' && Math.abs(minuti(p.ora) - m) < durata)
    .reduce((s, p) => s + p.persone, 0)
  return Math.max(0, posti - occupati)
}

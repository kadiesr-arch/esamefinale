// Tavoli della sala: la Sala apre un tavolo (coperti + codice per il QR)
// e lo libera quando i clienti se ne vanno. Lavora sull'archivio condiviso.
//
// Un tavolo aperto è: { id, coperti, codice, aperto }
//  - id: cambia a ogni apertura (così chi era seduto prima non resta agganciato)
//  - codice: 4 cifre a caso, da dare ai clienti che usano il QR
import { aggiornaArchivio, leggiArchivio, nuovoId } from './archivio.js'

/** Numero di tavoli della sala. */
export const NUMERO_TAVOLI = 20

/** Coperti massimi per un tavolo (anche con tavoli uniti). */
export const COPERTI_MAX = 20

/** Il tavolo aperto con quel numero, oppure null se è libero. */
export function tavoloAperto(archivio, numero) {
  return archivio.tavoli[numero] ?? null
}

/** Codice di 4 cifre a caso, diverso da quelli dei tavoli già aperti. */
function nuovoCodice(tavoli) {
  const usati = new Set(Object.values(tavoli).map((t) => t.codice))
  let codice
  do {
    codice = String(Math.floor(Math.random() * 10000)).padStart(4, '0')
  } while (usati.has(codice))
  return codice
}

/** La Sala apre un tavolo libero. Restituisce il codice per il QR (null se non riesce). */
export function apriTavolo(numero, coperti) {
  if (tavoloAperto(leggiArchivio(), numero)) return null
  let codice = null
  const salvato = aggiornaArchivio((a) => {
    codice = nuovoCodice(a.tavoli)
    const tavolo = { id: nuovoId(), coperti, codice, aperto: new Date().toISOString() }
    return { ...a, tavoli: { ...a.tavoli, [numero]: tavolo } }
  })
  return salvato ? codice : null
}

/** Cambia i coperti di un tavolo già aperto (arriva un'altra persona…). */
export function cambiaCoperti(numero, coperti) {
  aggiornaArchivio((a) => {
    const tavolo = a.tavoli[numero]
    if (!tavolo) return a
    return { ...a, tavoli: { ...a.tavoli, [numero]: { ...tavolo, coperti } } }
  })
}

/**
 * Libera il tavolo: chiude i suoi giri (chi si siede dopo non li vede più)
 * e le sue chiamate. Le comande già in preparazione restano ai reparti.
 * La Cassa lo fa da sola quando incassa.
 */
export function liberaTavolo(numero) {
  aggiornaArchivio((a) => senzaTavolo(a, numero))
}

/** Come liberaTavolo, ma su un archivio già in mano (così si può salvare tutto insieme). */
export function senzaTavolo(a, numero) {
  const tavoli = { ...a.tavoli }
  delete tavoli[numero]
  return {
    ...a,
    tavoli,
    giri: a.giri.map((g) => (g.tipo === 'tavolo' && g.tavolo === numero && !g.chiuso ? { ...g, chiuso: true } : g)),
    chiamate: a.chiamate.map((c) => (c.tavolo === numero && !c.fatta ? { ...c, fatta: true } : c)),
  }
}

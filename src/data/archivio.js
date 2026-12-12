// Archivio condiviso del locale: tavoli aperti, ordini, comande, chiamate, piatti esauriti.
// Oggi vive nel localStorage del browser ed è sincronizzato tra le schede
// (evento "storage"). È l'UNICO punto che legge e scrive questi dati:
// per passare a Supabase si cambia solo questo file (e ordini.js, tavoli.js, banco.js).

const CHIAVE = 'erforno:archivio'
const VERSIONE = 1

const VUOTO = { versione: VERSIONE, tavoli: {}, giri: [], comande: [], chiamate: [], esauriti: [], banco: [], incassi: [], prenotazioni: [], chiusure: [] }

const ascoltatori = new Set()
let ultimoTesto = null
let ultimoValore = VUOTO

/** Legge l'archivio. Restituisce sempre lo stesso oggetto finché i dati non cambiano. */
export function leggiArchivio() {
  let testo = null
  try {
    testo = localStorage.getItem(CHIAVE)
  } catch {
    // localStorage non disponibile (es. navigazione privata molto restrittiva)
  }
  if (testo === ultimoTesto) return ultimoValore
  ultimoTesto = testo
  try {
    const dati = testo ? JSON.parse(testo) : null
    ultimoValore = dati?.versione === VERSIONE ? { ...VUOTO, ...dati } : VUOTO
  } catch {
    ultimoValore = VUOTO // dati rovinati: si riparte da vuoto
  }
  return ultimoValore
}

/**
 * Cambia l'archivio: `modifica` riceve i dati attuali e restituisce quelli nuovi.
 * Restituisce false se il browser non lascia salvare (spazio pieno, bloccato…).
 * Limite noto: se due schede scrivono nello stesso istante, una modifica può perdersi
 * (con Supabase si risolve sul server).
 */
export function aggiornaArchivio(modifica) {
  const nuovo = { ...modifica(leggiArchivio()), versione: VERSIONE }
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(nuovo))
  } catch {
    return false
  }
  avvisa()
  return true
}

/** Avvisa quando l'archivio cambia (in questa scheda o in un'altra). Restituisce la funzione per smettere. */
export function iscriviti(funzione) {
  ascoltatori.add(funzione)
  return () => ascoltatori.delete(funzione)
}

function avvisa() {
  for (const f of ascoltatori) f()
}

// Un'altra scheda ha scritto: aggiorniamo chi sta guardando
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === CHIAVE || e.key === null) avvisa()
  })
}

/** Identificativo breve e unico (per giri, comande, chiamate). */
export function nuovoId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`
}

// Archivio condiviso del locale: tavoli aperti, ordini, comande, chiamate, piatti esauriti, incassi…
// È l'UNICO punto che legge e scrive questi dati.
//
// Due modi di funzionare:
// - SENZA Supabase (mancano VITE_SUPABASE_URL / VITE_SUPABASE_KEY nel .env): i dati vivono nel
//   localStorage del browser e si sincronizzano solo tra le schede dello stesso browser (evento "storage").
// - CON Supabase: il localStorage resta come copia locale (così la lettura è immediata), ma ogni modifica
//   va anche nella tabella "archivio" di Supabase (una sola riga con tutto dentro) e ogni 2 secondi
//   ogni schermo rilegge la riga. Così tablet, telefoni e computer diversi vedono gli stessi dati.
//
// Due schermi che scrivono insieme: ogni salvataggio dice a Supabase "aggiorna solo se la riga è ancora
// quella che conosco" (colonna `aggiornato`). Se nel frattempo qualcun altro ha salvato, si rilegge la riga
// e si riapplica la propria modifica sui dati nuovi: nessuna modifica va persa.

const CHIAVE = 'erforno:archivio'
const VERSIONE = 1
const OGNI_MS = 2000 // ogni quanto rileggere Supabase
const RIPROVA_MS = 4000 // attesa dopo un errore di rete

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
    ultimoValore = normalizza(testo ? JSON.parse(testo) : null)
  } catch {
    ultimoValore = VUOTO // dati rovinati: si riparte da vuoto
  }
  return ultimoValore
}

/** Dati validi oppure archivio vuoto (versione diversa, riga nuova di Supabase `{}`…). */
function normalizza(dati) {
  return dati?.versione === VERSIONE ? { ...VUOTO, ...dati } : VUOTO
}

/** Applica una modifica e rimette il numero di versione. */
function applica(dati, modifica) {
  return { ...modifica(dati), versione: VERSIONE }
}

/** Scrive la copia locale. Restituisce false se il browser non lascia salvare. */
function salvaLocale(dati) {
  try {
    localStorage.setItem(CHIAVE, JSON.stringify(dati))
    return true
  } catch {
    return false
  }
}

/**
 * Cambia l'archivio: `modifica` riceve i dati attuali e restituisce quelli nuovi.
 * Restituisce false se il browser non lascia salvare (spazio pieno, bloccato…).
 * Con Supabase la modifica si vede subito qui e parte verso il server; se il server nel frattempo
 * è cambiato, `modifica` viene rieseguita sui dati nuovi (per questo deve partire sempre dai dati che riceve).
 */
export function aggiornaArchivio(modifica) {
  const nuovo = applica(leggiArchivio(), modifica)
  if (!salvaLocale(nuovo)) return false
  if (remoto) {
    remoto.pendenti.push(modifica)
    inviaPendenti()
  }
  avvisa()
  return true
}

/** Avvisa quando l'archivio cambia (in questa scheda, in un'altra o su un altro dispositivo). Restituisce la funzione per smettere. */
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

// ───────────────────────── Supabase (facoltativo) ─────────────────────────

const URL_SUPABASE = import.meta.env.VITE_SUPABASE_URL?.trim().replace(/\/+$/, '')
const CHIAVE_SUPABASE = import.meta.env.VITE_SUPABASE_KEY?.trim()

/** true se l'app salva i dati su Supabase (utile per mostrarlo nell'interfaccia). */
export const usaSupabase = Boolean(URL_SUPABASE && CHIAVE_SUPABASE && typeof window !== 'undefined')

// Stato della sincronizzazione (solo con Supabase)
const remoto = usaSupabase
  ? {
      base: null, // ultima riga confermata dal server: { dati, aggiornato }
      pendenti: [], // modifiche fatte qui e non ancora confermate dal server
      invioInCorso: false,
      letturaInCorso: false,
    }
  : null

function intestazioni(extra = {}) {
  const h = { apikey: CHIAVE_SUPABASE, 'Content-Type': 'application/json', ...extra }
  // le vecchie chiavi "anon" sono JWT (iniziano con eyJ) e vanno anche in Authorization;
  // le nuove "sb_publishable_…" bastano nell'intestazione apikey
  if (CHIAVE_SUPABASE.startsWith('eyJ')) h.Authorization = `Bearer ${CHIAVE_SUPABASE}`
  return h
}

const RIGA = `${URL_SUPABASE}/rest/v1/archivio?id=eq.1`

/** Legge la riga dal server: { dati, aggiornato }. */
async function leggiRemoto() {
  const r = await fetch(`${RIGA}&select=dati,aggiornato`, { headers: intestazioni(), cache: 'no-store' })
  if (!r.ok) throw new Error(`Supabase ${r.status}`)
  const righe = await r.json()
  if (!righe.length) throw new Error('Supabase: riga dell’archivio mancante (vedi ISTRUZIONI-PIN.md)')
  return righe[0]
}

/** Salva sul server solo se la riga è ancora `base`. Restituisce la riga nuova, o null se qualcuno ha salvato prima. */
async function scriviRemoto(dati, base) {
  const r = await fetch(`${RIGA}&aggiornato=eq.${encodeURIComponent(base.aggiornato)}`, {
    method: 'PATCH',
    headers: intestazioni({ Prefer: 'return=representation' }),
    body: JSON.stringify({ dati, aggiornato: new Date().toISOString() }),
  })
  if (!r.ok) throw new Error(`Supabase ${r.status}`)
  const righe = await r.json()
  return righe[0] ?? null
}

/** Mostra qui i dati del server più le modifiche locali non ancora confermate. */
function mostra() {
  const dati = remoto.pendenti.reduce(applica, normalizza(remoto.base.dati))
  if (JSON.stringify(dati) === ultimoTesto) return
  salvaLocale(dati)
  avvisa()
}

const attendi = (ms) => new Promise((ok) => setTimeout(ok, ms))

/** Manda al server le modifiche in coda, una "fotografia" alla volta. */
async function inviaPendenti() {
  if (remoto.invioInCorso) return
  remoto.invioInCorso = true
  while (remoto.pendenti.length) {
    try {
      if (!remoto.base) remoto.base = await leggiRemoto()
      const quante = remoto.pendenti.length
      const dati = remoto.pendenti.reduce(applica, normalizza(remoto.base.dati))
      const riga = await scriviRemoto(dati, remoto.base)
      if (riga) {
        remoto.base = riga
        remoto.pendenti.splice(0, quante)
      } else {
        remoto.base = await leggiRemoto() // qualcuno ha salvato prima: si riapplica sui dati nuovi
      }
      mostra()
    } catch (errore) {
      console.warn('Er Forno · salvataggio su Supabase non riuscito, riprovo:', errore)
      await attendi(RIPROVA_MS)
    }
  }
  remoto.invioInCorso = false
}

/** Rilegge il server e, se la riga è cambiata, aggiorna gli schermi. */
async function controllaRemoto() {
  if (remoto.letturaInCorso || remoto.invioInCorso || remoto.pendenti.length) return
  remoto.letturaInCorso = true
  try {
    const riga = await leggiRemoto()
    // durante la lettura può essere partita una modifica locale: in quel caso ci pensa l'invio
    if (!remoto.invioInCorso && !remoto.pendenti.length && riga.aggiornato !== remoto.base?.aggiornato) {
      remoto.base = riga
      mostra()
    }
  } catch (errore) {
    console.warn('Er Forno · lettura da Supabase non riuscita:', errore)
  } finally {
    remoto.letturaInCorso = false
  }
}

if (remoto) {
  controllaRemoto()
  setInterval(() => {
    if (document.visibilityState === 'visible') controllaRemoto()
  }, OGNI_MS)
  // tornando sulla scheda (o riaccendendo il tablet) si aggiorna subito
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') controllaRemoto()
  })
}

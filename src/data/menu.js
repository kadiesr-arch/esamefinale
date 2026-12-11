// Accesso ai dati del menu.
// Tutta l'interfaccia legge il menu SOLO da qui: quando passeremo a Supabase
// cambierà soltanto questo file, non le pagine.
import datiMenu from './menu.json'

/**
 * Carica il menu. Oggi legge il file JSON; è comunque "asincrona"
 * (restituisce una Promise) così le pagine gestiscono già caricamento ed errore,
 * come succederà con un database vero.
 */
export async function caricaMenu() {
  return datiMenu
}

/**
 * Piatti visibili ai clienti: spariscono quelli esauriti
 * (nel file JSON, oppure segnati dai reparti durante il servizio).
 */
export function piattiDisponibili(menu, esauriti = []) {
  return menu.piatti.filter((p) => p.disponibile !== false && !esauriti.includes(p.codice))
}

/** Cerca un piatto per codice (es. "PZ-01"). */
export function trovaPiatto(menu, codice) {
  return menu.piatti.find((p) => p.codice === codice) ?? null
}

/** Reparto che prepara il piatto (pizza, cucina o bar), deciso dalla sua categoria. */
export function repartoDi(menu, piatto) {
  return menu.categorie.find((c) => c.id === piatto.categoria)?.reparto ?? 'cucina'
}

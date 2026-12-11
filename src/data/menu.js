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

/** Piatti visibili ai clienti: quelli segnati come esauriti spariscono. */
export function piattiDisponibili(menu) {
  return menu.piatti.filter((p) => p.disponibile !== false)
}

/** Cerca un piatto per codice (es. "PZ-01"). */
export function trovaPiatto(menu, codice) {
  return menu.piatti.find((p) => p.codice === codice) ?? null
}

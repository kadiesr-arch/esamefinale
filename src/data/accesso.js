// Accesso del personale con PIN.
// Tutta l'interfaccia passa da qui: con Supabase cambierà solo questo file
// (il controllo del PIN si farà sul server, non più nel browser).
import { RUOLI_STAFF, ruoloDaPin } from '../config/pin.js'

const CHIAVE_SESSIONE = 'erforno:staff'

/**
 * La sessione dura finché la scheda del browser resta aperta (sessionStorage):
 * ricaricando la pagina si resta dentro, chiudendo la scheda si esce.
 */
export function ruoloCorrente() {
  try {
    const id = sessionStorage.getItem(CHIAVE_SESSIONE)
    return RUOLI_STAFF.find((r) => r.id === id) ?? null
  } catch {
    return null
  }
}

/** Controlla il PIN: restituisce il ruolo se è giusto, altrimenti null. */
export function accedi(pin) {
  const ruolo = ruoloDaPin(pin)
  if (!ruolo) return null
  try {
    sessionStorage.setItem(CHIAVE_SESSIONE, ruolo.id)
  } catch {
    /* senza storage la sessione vale solo finché non si ricarica */
  }
  return ruolo
}

export function esci() {
  try {
    sessionStorage.removeItem(CHIAVE_SESSIONE)
  } catch {
    /* niente da fare */
  }
}

/** La Cassa è superuser: può aprire le pagine di tutti i ruoli. Gli altri solo la propria. */
export function puoAprire(ruolo, idPagina) {
  if (!ruolo) return false
  return ruolo.id === 'cassa' || ruolo.id === idPagina
}

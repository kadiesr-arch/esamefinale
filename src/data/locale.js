// Dati del locale (indirizzo, contatti, orari): tutto il sito li legge da qui.
// Per cambiarli basta modificare src/data/locale.json.
import locale from './locale.json'

export default locale

/** "Vicolo dei Fornari 12, 00153 Roma" */
export function indirizzoCompleto() {
  const { via, cap, citta } = locale.indirizzo
  return `${via}, ${cap} ${citta}`
}

/** Link "Apri in Google Maps" (si apre nell'app o nel browser, senza mappa incorporata né cookie). */
export function linkMappa() {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${indirizzoCompleto()} ${locale.indirizzo.quartiere}`)}`
}

/** "+39 06 0000 1234" → "tel:+390600001234" */
export function linkTelefono() {
  return `tel:${locale.telefono.replace(/[^\d+]/g, '')}`
}

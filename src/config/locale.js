// Dati del locale usati dal sito pubblico (Home, Chi siamo, Contatti, piè di pagina).
// Sono DATI DI FANTASIA verosimili, dichiarati come tali nel piè di pagina.
// Per cambiare indirizzo, telefono o orari basta modificare questo file.

export const LOCALE = {
  nome: 'Er Forno',
  sottotitolo: 'Pizzeria · Trattoria',
  slogan: 'Pizzeria e trattoria a Trastevere',
  indirizzo: 'Via della Lungaretta 42',
  cap: '00153',
  quartiere: 'Trastevere',
  citta: 'Roma',
  telefono: '06 5812 3456',
  telefonoLink: '+390658123456', // stesso numero, senza spazi, per il link "tel:"
  email: 'ciao@erforno.example',
  comeArrivare: 'Tram 8, fermata Belli · a 5 minuti a piedi da Piazza di Santa Maria in Trastevere.',
  apertura: 2009,
}

/** Orari settimanali: `fasce` vuote = chiuso. */
export const ORARI = [
  { giorno: 'Lunedì', fasce: [] },
  { giorno: 'Martedì', fasce: ['12:30–15:00', '19:00–23:30'] },
  { giorno: 'Mercoledì', fasce: ['12:30–15:00', '19:00–23:30'] },
  { giorno: 'Giovedì', fasce: ['12:30–15:00', '19:00–23:30'] },
  { giorno: 'Venerdì', fasce: ['12:30–15:00', '19:00–00:00'] },
  { giorno: 'Sabato', fasce: ['12:30–15:30', '19:00–00:00'] },
  { giorno: 'Domenica', fasce: ['12:30–15:30', '19:00–23:00'] },
]

/** Piatti consigliati in Home (codici di menu.json). */
export const CONSIGLIATI = ['PZ-06', 'AN-01', 'PR-02', 'DO-02']

/** Foto grande della Home: una pizza del menu. */
export const FOTO_HOME = 'PZ-01'

/** Link "Apri in Google Maps" (si apre fuori dal sito, nessuna mappa incorporata). */
export function linkMappa() {
  const dove = `${LOCALE.indirizzo}, ${LOCALE.cap} ${LOCALE.citta}`
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(dove)}`
}

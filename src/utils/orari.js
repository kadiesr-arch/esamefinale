// Orari del locale: giorni, fasce, "aperto ora" e orari prenotabili.
// Le fasce sono [apertura, chiusura] in formato "HH:MM"; "24:00" = mezzanotte.

export const GIORNI = [
  ['lunedi', 'Lunedì'],
  ['martedi', 'Martedì'],
  ['mercoledi', 'Mercoledì'],
  ['giovedi', 'Giovedì'],
  ['venerdi', 'Venerdì'],
  ['sabato', 'Sabato'],
  ['domenica', 'Domenica'],
]

/** "19:30" → 1170 minuti dalla mezzanotte */
export const minuti = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** 1170 → "19:30" (1440 → "24:00") */
export const orario = (min) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`

/** Chiave del giorno ("lunedi"…) per una data. In JS la settimana parte da domenica (0). */
export function chiaveGiorno(data) {
  return GIORNI[(data.getDay() + 6) % 7][0]
}

/** "12:00–15:00 · 19:00–23:30" oppure "Chiuso" */
export function testoFasce(fasce) {
  if (!fasce || fasce.length === 0) return 'Chiuso'
  return fasce.map(([a, c]) => `${a}–${c}`).join(' · ')
}

/**
 * Il locale è aperto adesso? Restituisce { aperto, testo }.
 * Es. "Aperto ora · chiude alle 15:00", "Chiuso · apre alle 19:00", "Chiuso · apre martedì alle 12:00".
 * Usa l'ora del dispositivo di chi guarda (va bene per un locale e clienti a Roma).
 */
export function statoApertura(orari, adesso = new Date()) {
  const ora = adesso.getHours() * 60 + adesso.getMinutes()
  const oggi = orari[chiaveGiorno(adesso)] ?? []

  for (const [a, c] of oggi) {
    if (ora >= minuti(a) && ora < minuti(c)) return { aperto: true, testo: `Aperto ora · chiude alle ${c === '24:00' ? 'mezzanotte' : c}` }
  }
  const prossimaOggi = oggi.find(([a]) => minuti(a) > ora)
  if (prossimaOggi) return { aperto: false, testo: `Chiuso · apre alle ${prossimaOggi[0]}` }

  // Cerca il primo giorno successivo con almeno una fascia
  for (let i = 1; i <= 7; i++) {
    const giorno = new Date(adesso)
    giorno.setDate(adesso.getDate() + i)
    const fasce = orari[chiaveGiorno(giorno)] ?? []
    if (fasce.length > 0) {
      const quando = i === 1 ? 'domani' : GIORNI[(giorno.getDay() + 6) % 7][1].toLowerCase()
      return { aperto: false, testo: `Chiuso · apre ${quando} alle ${fasce[0][0]}` }
    }
  }
  return { aperto: false, testo: 'Chiuso' }
}

/**
 * Orari prenotabili in un giorno: ogni `intervallo` minuti dentro le fasce,
 * fino a `margine` minuti prima della chiusura. Es. 12:00, 12:30 … 14:00, 19:00 …
 */
export function orariPrenotabili(fasce, intervallo = 30, margine = 60) {
  const risultato = []
  for (const [a, c] of fasce ?? []) {
    for (let m = minuti(a); m <= minuti(c) - margine; m += intervallo) risultato.push(orario(m))
  }
  return risultato
}

/**
 * Orari di ritiro dell'asporto: ogni `intervallo` minuti, da `anticipo` minuti da adesso
 * fino alla chiusura. Se oggi non c'è più posto, si passa al primo giorno aperto.
 * Restituisce { quando: 'oggi' | 'domani' | 'sabato'…, data: Date (mezzanotte), orari: ['19:15', …] }
 * oppure null se il locale non apre mai.
 */
// Limite: le fasce che passano la mezzanotte (es. 19:00–01:00) non sono gestite; usare "24:00".
export function orariRitiro(orari, adesso = new Date(), intervallo = 15, anticipo = 20) {
  for (let i = 0; i <= 7; i++) {
    const giorno = new Date(adesso)
    giorno.setHours(0, 0, 0, 0)
    giorno.setDate(giorno.getDate() + i)
    const minimo = i === 0 ? adesso.getHours() * 60 + adesso.getMinutes() + anticipo : 0
    const elenco = []
    for (const [a, c] of orari[chiaveGiorno(giorno)] ?? []) {
      // il primo ritiro arriva almeno `anticipo` minuti dopo l'apertura (e da adesso)
      const primo = Math.ceil((minuti(a) + anticipo) / intervallo) * intervallo // orari tondi: :00, :15, :30, :45
      for (let m = primo; m <= minuti(c) - intervallo; m += intervallo) if (m >= minimo) elenco.push(orario(m))
    }
    if (elenco.length > 0) {
      const quando = i === 0 ? 'oggi' : i === 1 ? 'domani' : GIORNI[(giorno.getDay() + 6) % 7][1].toLowerCase()
      return { quando, data: giorno, orari: elenco }
    }
  }
  return null
}

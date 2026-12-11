// Formattazione di prezzi e testi ripetuti in tutta l'app.

const formatoEuro = new Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })

/** 8 → "8,00 €" */
export function euro(valore) {
  return formatoEuro.format(valore)
}

/** 1 → "1 piatto", 3 → "3 piatti" */
export function piatti(n) {
  return `${n} ${n === 1 ? 'piatto' : 'piatti'}`
}

/** "2026-12-11T19:05:00Z" → "20:05" (ora locale) */
export function ora(dataIso) {
  return new Date(dataIso).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })
}

/** Minuti passati da una data, es. 0 → "adesso", 7 → "7 min fa" */
export function minutiFa(dataIso, adesso = Date.now()) {
  const minuti = Math.max(0, Math.floor((adesso - new Date(dataIso).getTime()) / 60000))
  return minuti === 0 ? 'adesso' : `${minuti} min fa`
}

/** Chi ha ordinato: "Tavolo 5 · Marco" oppure "Asporto A-012 · Giulia". */
export function etichettaOrdine({ tipo, tavolo, cliente, numero }) {
  const dove = tipo === 'asporto' ? `Asporto${numero ? ` ${numero}` : ''}` : `Tavolo ${tavolo}`
  return cliente ? `${dove} · ${cliente}` : dove
}

/** Orario di ritiro: "20:15" se è oggi, altrimenti "sab 12/12 20:15". */
export function oraRitiro(dataIso, adesso = new Date()) {
  const d = new Date(dataIso)
  if (d.toDateString() === new Date(adesso).toDateString()) return ora(dataIso)
  return `${d.toLocaleDateString('it-IT', { weekday: 'short', day: '2-digit', month: '2-digit' })} ${ora(dataIso)}`
}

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

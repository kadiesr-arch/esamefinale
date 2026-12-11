// Dati provvisori ancora finti: coperti e codice del tavolo.
// Nel prossimo pezzo dello Step 3 la Sala apre il tavolo (coperti e codice veri).

/** Numero di tavoli della sala. */
export const NUMERO_TAVOLI = 20

/** Coperti di un tavolo appena aperto dalla Sala (finto). */
export const COPERTI_DEMO = 2

/** Il codice di 4 cifre per agganciarsi al tavolo: nel mockup va bene qualsiasi codice. */
export function codiceTavoloValido(codice) {
  return /^\d{4}$/.test(codice)
}
